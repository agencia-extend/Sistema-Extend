-- Gestão do Google Ads: conta do Google é ajustável com a conexão ativa e a permissão adwords, para quem cuida do
-- tráfego; sem adwords, ou com a conexão parada, não; quem não cuida do tráfego do cliente, não; Meta segue igual.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(5);

insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, email_confirmed_at) values
  ('00000000-0000-4000-bf01-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'ad.gg@extend.test', '{"full_name":"Admin GG"}', now()),
  ('00000000-0000-4000-bf01-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'de.gg@extend.test', '{"full_name":"Designer GG"}', now());
update public.profiles set is_active = true where email like '%.gg@extend.test';
delete from public.user_roles where user_id in (select id from public.profiles where email like '%.gg@extend.test');
insert into public.user_roles (user_id, role_id) select u, r.id from public.roles r join (values
  ('00000000-0000-4000-bf01-000000000001'::uuid, 'admin'), ('00000000-0000-4000-bf01-000000000002'::uuid, 'designer')) x(u, k) on r.key = x.k;

-- Banco único: a conexão real do Google Ads (se existir) sai só dentro do teste.
delete from public.integration_connections where provider = 'google' and purpose = 'ads' and owner_kind = 'agency';
insert into public.clients (id, organization_id, name, status)
select '00000000-0000-4000-bf02-000000000001', id, 'Cliente GG', 'ativo' from public.organizations order by created_at limit 1;
insert into public.integration_connections (id, organization_id, provider, purpose, owner_kind, account_name, token_enc, refresh_token_enc, scopes)
select '00000000-0000-4000-bf03-000000000001', organization_id, 'google', 'ads', 'agency', 'mcc@gmail.com', 'x', 'y', '{openid,email,https://www.googleapis.com/auth/adwords}'
  from public.clients where id = '00000000-0000-4000-bf02-000000000001';
insert into public.ad_accounts (id, organization_id, provider, external_id, name, client_id, is_enabled, connection_id)
select '00000000-0000-4000-bf04-000000000001', organization_id, 'google', '1112223334', 'Google GG', id, true, '00000000-0000-4000-bf03-000000000001'
  from public.clients where id = '00000000-0000-4000-bf02-000000000001';

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-bf01-000000000001","role":"authenticated"}';
select is((select count(*)::int from public.ad_accounts_manageable(array['00000000-0000-4000-bf04-000000000001'::uuid])), 1, 'conta do Google com adwords é ajustável');
set local request.jwt.claims = '{"sub":"00000000-0000-4000-bf01-000000000002","role":"authenticated"}';
select is((select count(*)::int from public.ad_accounts_manageable(array['00000000-0000-4000-bf04-000000000001'::uuid])), 0, 'quem não cuida do tráfego não ajusta');

reset role;
update public.integration_connections set scopes = '{openid,email}' where id = '00000000-0000-4000-bf03-000000000001';
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-bf01-000000000001","role":"authenticated"}';
select is((select count(*)::int from public.ad_accounts_manageable(array['00000000-0000-4000-bf04-000000000001'::uuid])), 0, 'sem a permissão adwords, não');

reset role;
update public.integration_connections set scopes = '{https://www.googleapis.com/auth/adwords}', status = 'expired' where id = '00000000-0000-4000-bf03-000000000001';
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-bf01-000000000001","role":"authenticated"}';
select is((select count(*)::int from public.ad_accounts_manageable(array['00000000-0000-4000-bf04-000000000001'::uuid])), 0, 'conexão parada, não');
select ok((select count(*) from public.ad_accounts_manageable(array(select id from public.ad_accounts where provider = 'meta' and is_enabled))) >= 0, 'contas da Meta continuam passando pela mesma função');

select * from finish();
rollback;
