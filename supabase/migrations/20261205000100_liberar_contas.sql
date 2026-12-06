-- RF-PER-06 / RF-ADS-09: o gerente de tráfego (ads.access.manage) libera contas de anúncio para os outros gestores.
-- A liberação SOMA ao acesso que a pessoa já tem pelos clientes em que está marcada: com a conta liberada, ela vê os
-- dados da conta (campanhas, conjuntos, anúncios, números) e, se tiver ads.manage, ajusta as campanhas pelo sistema.
-- Ficha do cliente, metas, alertas e relatórios continuam pela equipe do cliente.

create table public.ad_account_access (
  ad_account_id   uuid not null references public.ad_accounts (id) on delete cascade,
  profile_id      uuid not null references public.profiles (id) on delete cascade,
  organization_id uuid not null references public.organizations (id) on delete cascade,
  granted_by      uuid references public.profiles (id) on delete set null,
  created_at      timestamptz not null default now(),
  primary key (ad_account_id, profile_id)
);
create index ad_account_access_profile on public.ad_account_access (profile_id);
alter table public.ad_account_access enable row level security;
-- Quem libera vê todas; cada pessoa vê as próprias. Escrita só pela função set_ad_account_access.
create policy ad_account_access_select on public.ad_account_access for select to authenticated
  using (organization_id = (select private.org_id())
         and (profile_id = (select auth.uid()) or (select private.has_perm('ads.access.manage'))));
revoke all on public.ad_account_access from anon, authenticated;
grant select on public.ad_account_access to authenticated;

-- A pessoa pode usar a permissão nesta conta: pelo cliente (escopo normal) ou porque a conta foi liberada para ela.
create or replace function private.can_ad_account(p_key text, p_account uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.ad_accounts a
     where a.id = p_account and a.organization_id = private.org_id()
       and (
         (a.client_id is not null and private.can_client(p_key, a.client_id))
         or (private.perm_scope(p_key) is not null
             and exists (select 1 from public.ad_account_access g where g.ad_account_id = a.id and g.profile_id = auth.uid()))
       )
  );
$$;
revoke all on function private.can_ad_account(text, uuid) from public, anon;
grant execute on function private.can_ad_account(text, uuid) to authenticated;

-- Dados sincronizados (campanhas, conjuntos, anúncios, números, rodadas): as políticas já chamam esta função.
create or replace function private.can_see_ad_account(p_account uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.has_perm('ads.connect') or private.can_ad_account('ads.read', p_account);
$$;

drop policy ad_accounts_select on public.ad_accounts;
create policy ad_accounts_select on public.ad_accounts for select to authenticated
  using (organization_id = (select private.org_id())
         and ((select private.has_perm('ads.connect')) or private.can_ad_account('ads.read', id)));

-- Ajustes de campanha: a conta liberada também vale (com ads.manage).
create or replace function public.ad_accounts_manageable(p_ids uuid[])
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select a.id
    from public.ad_accounts a
    join public.integration_connections c on c.id = a.connection_id and c.status = 'active'
   where a.id = any(p_ids)
     and a.organization_id = private.org_id()
     and a.provider = 'meta'
     and a.is_enabled
     and a.client_id is not null
     and 'ads_management' = any(c.scopes)
     and private.can_ad_account('ads.manage', a.id);
$$;

create or replace function public.record_ad_change(p_account uuid, p_category text, p_what text, p_why text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_acc public.ad_accounts;
  v_id uuid;
begin
  select * into v_acc from public.ad_accounts where id = p_account and organization_id = private.org_id();
  if v_acc.id is null or v_acc.client_id is null then raise exception 'Conta não encontrada.' using errcode = 'P0002'; end if;
  if not private.can_ad_account('ads.manage', v_acc.id) then
    raise exception 'Só o tráfego do cliente ou quem tem a conta liberada ajusta as campanhas.' using errcode = '42501';
  end if;
  if p_category not in ('orcamento', 'campanha', 'pausa', 'ativacao') then
    raise exception 'Tipo de ajuste inválido.' using errcode = '22023';
  end if;
  perform set_config('extend.ad_change', 'on', true);
  insert into public.change_logs (organization_id, client_id, ad_account_id, platform, category, what, why, source, created_by)
  values (v_acc.organization_id, v_acc.client_id, v_acc.id, v_acc.provider, p_category, left(p_what, 500), nullif(left(btrim(p_why), 1000), ''), 'sistema', auth.uid())
  returning id into v_id;
  return v_id;
end;
$$;

-- Gestores que podem receber contas: equipe ativa que lê anúncios só por cliente (o escopo "todos" já vê tudo).
create or replace function public.ad_access_people()
returns table (id uuid, full_name text, email text, roles text, clients int, granted uuid[])
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.has_perm('ads.access.manage') then
    raise exception 'Você não tem permissão para liberar contas.' using errcode = '42501';
  end if;
  return query
  select p.id, p.full_name, p.email,
         (select string_agg(r.name, ', ' order by r.name) from public.user_roles ur join public.roles r on r.id = ur.role_id where ur.user_id = p.id),
         (select count(distinct m.client_id)::int from public.client_members m join public.clients c on c.id = m.client_id and c.deleted_at is null where m.profile_id = p.id),
         coalesce((select array_agg(g.ad_account_id) from public.ad_account_access g where g.profile_id = p.id), '{}')
    from public.profiles p
   where p.organization_id = private.org_id()
     and p.is_active and p.portal_client_id is null
     and private.user_perm_scope(p.id, 'ads.read') is not null
     and private.user_perm_scope(p.id, 'ads.read') <> 'all'
     and private.user_perm_scope(p.id, 'ads.manage') is not null
   order by p.full_name;
end;
$$;
revoke all on function public.ad_access_people() from public, anon;
grant execute on function public.ad_access_people() to authenticated;

-- Define as contas liberadas da pessoa (substitui a lista). Avisa a pessoa do que entrou e do que saiu.
create or replace function public.set_ad_account_access(p_profile uuid, p_accounts uuid[])
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_org uuid := private.org_id();
  v_ids uuid[] := coalesce(p_accounts, '{}');
  v_added text;
  v_removed text;
  v_changes int := 0;
  v_n int;
begin
  if not private.has_perm('ads.access.manage') then
    raise exception 'Você não tem permissão para liberar contas.' using errcode = '42501';
  end if;
  if p_profile = auth.uid() then
    raise exception 'Você não libera contas para si mesmo.' using errcode = 'P0001';
  end if;
  if not exists (
    select 1 from public.profiles p
     where p.id = p_profile and p.organization_id = v_org and p.is_active and p.portal_client_id is null
       and private.user_perm_scope(p.id, 'ads.read') is not null
       and private.user_perm_scope(p.id, 'ads.read') <> 'all'
       and private.user_perm_scope(p.id, 'ads.manage') is not null
  ) then
    raise exception 'Esta pessoa não é gestora de tráfego com acesso por cliente.' using errcode = 'P0001';
  end if;
  if cardinality(v_ids) > 500 then raise exception 'Contas demais de uma vez.' using errcode = 'P0001'; end if;
  if exists (select 1 from unnest(v_ids) x(id) where not exists (select 1 from public.ad_accounts a where a.id = x.id and a.organization_id = v_org)) then
    raise exception 'Conta de anúncio não encontrada.' using errcode = 'P0002';
  end if;

  select string_agg(a.name, ', ' order by a.name) into v_removed
    from public.ad_account_access g join public.ad_accounts a on a.id = g.ad_account_id
   where g.profile_id = p_profile and not (g.ad_account_id = any(v_ids));
  delete from public.ad_account_access where profile_id = p_profile and not (ad_account_id = any(v_ids));
  get diagnostics v_n = row_count;
  v_changes := v_changes + v_n;

  select string_agg(a.name, ', ' order by a.name) into v_added
    from public.ad_accounts a
   where a.id = any(v_ids) and not exists (select 1 from public.ad_account_access g where g.ad_account_id = a.id and g.profile_id = p_profile);
  insert into public.ad_account_access (ad_account_id, profile_id, organization_id, granted_by)
  select x.id, p_profile, v_org, auth.uid() from unnest(v_ids) x(id)
  on conflict do nothing;
  get diagnostics v_n = row_count;
  v_changes := v_changes + v_n;

  if v_added is not null then
    perform private.notify(array[p_profile], 'ads_access', 'Contas de anúncio liberadas para você',
      left(v_added, 900), '/anuncios', null);
  end if;
  if v_removed is not null then
    perform private.notify(array[p_profile], 'ads_access', 'Contas de anúncio que deixaram de estar liberadas',
      left(v_removed, 900), '/anuncios', null);
  end if;
  return v_changes;
end;
$$;
revoke all on function public.set_ad_account_access(uuid, uuid[]) from public, anon;
grant execute on function public.set_ad_account_access(uuid, uuid[]) to authenticated;

-- Registro na auditoria (quem liberou/retirou, quando).
create trigger audit_ad_account_access after insert or delete on public.ad_account_access
  for each row execute function private.audit_row('', '');
