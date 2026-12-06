-- Gestão do Google Ads pelo sistema (como no HubSystem): as contas do Google também passam a ser "ajustáveis"
-- (pausar/ativar, orçamento, palavras-chave e negativas) para quem cuida do tráfego do cliente (ou tem a conta liberada),
-- com a conexão do Google ativa e a permissão adwords. Meta continua exigindo ads_management.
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
     and a.is_enabled
     and a.client_id is not null
     and ((a.provider = 'meta' and 'ads_management' = any(c.scopes))
          or (a.provider = 'google' and 'https://www.googleapis.com/auth/adwords' = any(c.scopes)))
     and private.can_ad_account('ads.manage', a.id);
$$;
revoke all on function public.ad_accounts_manageable(uuid[]) from public, anon;
grant execute on function public.ad_accounts_manageable(uuid[]) to authenticated;
