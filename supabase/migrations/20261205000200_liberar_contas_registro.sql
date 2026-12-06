-- Correção de 20261205000100: record_ad_change volta ao corpo original (motivo padrão "Ajuste feito pelo sistema." e
-- desliga extend.ad_change ao final); a única mudança continua sendo quem pode (conta liberada também vale).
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
  values (v_acc.organization_id, v_acc.client_id, v_acc.id, v_acc.provider, p_category, left(p_what, 500),
          coalesce(nullif(btrim(left(p_why, 1000)), ''), 'Ajuste feito pelo sistema.'), 'sistema', auth.uid())
  returning id into v_id;
  perform set_config('extend.ad_change', 'off', true);
  return v_id;
end;
$$;
revoke all on function public.record_ad_change(uuid, text, text, text) from public, anon;
grant execute on function public.record_ad_change(uuid, text, text, text) to authenticated;
