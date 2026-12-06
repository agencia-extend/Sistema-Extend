-- RF-ARQ-01/02/04: Google Drive da agência. Conexão "drive" (Google, da agência, escopo drive.file), pasta por cliente
-- (Sistema Extend / Cliente / Tipo / AAAA-MM) e arquivos enviados pelo card guardados como anexo com o id do Drive.
-- A raiz "Sistema Extend" fica em integration_connections.resource_id; as pastas criadas ficam em drive_folders
-- (o sistema só enxerga o que ele mesmo criou no Drive, então guarda os ids para não duplicar pastas).

alter table public.integration_connections drop constraint integration_connections_purpose_check;
alter table public.integration_connections add constraint integration_connections_purpose_check
  check (purpose in ('ads', 'calendar', 'drive'));
alter table public.integration_connections add constraint integration_connections_drive_google
  check (purpose <> 'drive' or (provider = 'google' and owner_kind = 'agency'));

create table public.drive_folders (
  organization_id uuid not null references public.organizations (id) on delete cascade,
  connection_id   uuid not null references public.integration_connections (id) on delete cascade,
  client_id       uuid not null references public.clients (id) on delete cascade,
  -- '' = pasta do cliente; 'Vídeos' = tipo; 'Vídeos/2026-12' = mês.
  path            text not null check (char_length(path) <= 200),
  folder_id       text not null check (folder_id ~ '^[A-Za-z0-9_-]{10,100}$'),
  created_at      timestamptz not null default now(),
  primary key (connection_id, client_id, path)
);
alter table public.drive_folders enable row level security;
revoke all on public.drive_folders from anon, authenticated;
-- Só o servidor (chave secreta) mexe; a tela lê a pasta do cliente pela função abaixo.

-- Pasta do cliente no Drive (para o link "Abrir no Drive"), para quem vê o cliente.
create or replace function public.client_drive_folder(p_client uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select f.folder_id
    from public.drive_folders f
    join public.integration_connections c on c.id = f.connection_id and c.purpose = 'drive' and c.status = 'active'
   where f.client_id = p_client and f.path = '' and f.organization_id = private.org_id()
     and private.can_client('clients.read', p_client);
$$;
revoke all on function public.client_drive_folder(uuid) from public, anon;
grant execute on function public.client_drive_folder(uuid) to authenticated;

-- Anexo do card que está no Drive: o link continua em url; o id permite prévia e conferência.
alter table public.task_attachments add column drive_file_id text check (drive_file_id ~ '^[A-Za-z0-9_-]{10,100}$');
alter table public.task_attachments add constraint task_attachments_drive_is_link check (drive_file_id is null or kind = 'link');
create index task_attachments_drive on public.task_attachments (drive_file_id) where drive_file_id is not null;

-- Conexões de anúncios: a rotina diária deixa o Drive de fora (não é tráfego); o Drive tem aviso próprio para quem
-- administra as integrações (integrations.manage), uma vez por dia enquanto estiver parado.
create or replace function private.integrations_tick()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  r record;
  v_users uuid[];
  v_name text;
  v_href text;
  v_title text;
  v_body text;
  v_stopped boolean;
  v_run timestamptz := clock_timestamp();
begin
  for r in
    select c.*, cl.name as client_name from public.integration_connections c
      left join public.clients cl on cl.id = c.client_id
     where c.owner_kind in ('agency', 'client')
       and c.purpose <> 'drive'
       and (c.owner_kind = 'agency' or (cl.deleted_at is null and cl.status in ('ativo', 'onboarding', 'pausado')))
       and (c.status <> 'active'
            or (c.refresh_token_enc is null and c.expires_at is not null and c.expires_at < now() + interval '7 days'))
  loop
    v_name := case when r.owner_kind = 'client' then 'o Facebook de ' || r.client_name
                   when r.provider = 'meta' then 'Meta (Facebook e Instagram)' else 'Google Ads' end;
    v_href := case when r.owner_kind = 'client' then '/clientes/' || r.client_id || '/trafego#facebook' else '/configuracoes/integracoes' end;
    v_stopped := r.status <> 'active' or r.expires_at < now();
    v_title := case when v_stopped then 'Conexão com ' || v_name || ' parou'
                    else 'Conexão com ' || v_name || ' vence em ' || greatest(1, extract(day from r.expires_at - now())::int) || ' dias' end;
    v_body := coalesce(r.last_error, case when r.owner_kind = 'client'
        then 'Reconecte na aba Tráfego do cliente ou envie um novo link para o cliente autorizar.'
        else 'Reconecte em Configurações › Integrações para os dados continuarem chegando.' end);
    continue when not private.raise_ad_alert(r.organization_id, case when r.owner_kind = 'client' then r.client_id end, 'conexao', r.id::text, v_title, v_body, v_href);
    v_users := private.ads_team(r.organization_id, case when r.owner_kind = 'client' then r.client_id end);
    continue when v_users is null;
    perform public.notify_users(v_users, 'ad_alert', v_title, v_body, v_href,
      'integracao:' || r.id || ':' || case when v_stopped
        then 'parada:' || to_char(private.today_sp(), 'YYYY-MM-DD') else 'vence:' || to_char(r.expires_at, 'YYYY-MM-DD') end,
      null);
  end loop;
  perform private.settle_ad_alerts(array['conexao'], v_run);

  for r in
    select c.* from public.integration_connections c
     where c.purpose = 'drive' and c.status <> 'active'
  loop
    select array_agg(p.id) into v_users from public.profiles p
     where p.organization_id = r.organization_id and p.is_active and p.portal_client_id is null
       and private.user_perm_scope(p.id, 'integrations.manage') is not null;
    continue when v_users is null;
    perform public.notify_users(v_users, 'system', 'Conexão com o Google Drive parou',
      coalesce(r.last_error, 'Reconecte em Configurações › Integrações para a equipe voltar a enviar arquivos pelos cards.'),
      '/configuracoes/integracoes', 'drive:' || r.id || ':parada:' || to_char(private.today_sp(), 'YYYY-MM-DD'), null);
  end loop;
end;
$$;
revoke all on function private.integrations_tick() from public, anon, authenticated;
