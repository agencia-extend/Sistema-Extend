-- Estrutura do cliente (decisão de 06/12/2026): cada cliente tem o próprio BM, Facebook, Instagram e Google Ads; o
-- sistema conecta a estrutura de cada um, separado. A Meta do cliente já existia ("Facebook do cliente"); agora também o
-- Google do cliente: conexão do Google com owner_kind = 'client' e o link para o cliente autorizar, por plataforma.

alter table public.integration_connections drop constraint integration_connections_client_meta;
alter table public.integration_connections add constraint integration_connections_client_meta
  check (owner_kind <> 'client' or purpose = 'ads');

alter table public.client_connect_links drop constraint client_connect_links_provider_check;
alter table public.client_connect_links add constraint client_connect_links_provider_check check (provider in ('meta', 'google'));

-- Um link aberto por cliente e plataforma: gerar outro cancela só o anterior da mesma plataforma.
drop function public.create_client_connect_link(uuid, text, int);
create function public.create_client_connect_link(p_client uuid, p_token_hash text, p_days int default 7, p_provider text default 'meta')
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_org uuid;
  v_id uuid;
begin
  select organization_id into v_org from public.clients where id = p_client and deleted_at is null and organization_id = private.org_id();
  if v_org is null then
    raise exception 'Cliente não encontrado.' using errcode = 'P0002';
  end if;
  if not private.can_client('ads.manage', p_client) then
    raise exception 'Você não tem permissão para conectar as contas deste cliente.' using errcode = '42501';
  end if;
  if p_provider not in ('meta', 'google') then
    raise exception 'Plataforma inválida.' using errcode = '22023';
  end if;
  if p_token_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'Código inválido.' using errcode = '22023';
  end if;
  update public.client_connect_links set revoked_at = now()
   where client_id = p_client and provider = p_provider and revoked_at is null and used_at is null;
  insert into public.client_connect_links (organization_id, client_id, provider, token_hash, created_by, expires_at)
  values (v_org, p_client, p_provider, p_token_hash, auth.uid(), now() + make_interval(days => greatest(1, least(p_days, 30))))
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.create_client_connect_link(uuid, text, int, text) from public, anon;
grant execute on function public.create_client_connect_link(uuid, text, int, text) to authenticated;

-- Aviso de conexão parada: nome e link certos também para o Google do cliente.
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
    v_name := case when r.owner_kind = 'client' then (case r.provider when 'meta' then 'o Facebook de ' else 'o Google Ads de ' end) || r.client_name
                   when r.provider = 'meta' then 'Meta (Facebook e Instagram)' else 'Google Ads' end;
    v_href := case when r.owner_kind = 'client' then '/clientes/' || r.client_id || '/trafego#conexoes' else '/configuracoes/integracoes' end;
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
