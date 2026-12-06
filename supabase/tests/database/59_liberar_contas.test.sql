-- Liberação de contas (RF-PER-06): o gerente de tráfego libera uma conta para o gestor; o gestor passa a ver a conta e
-- os dados dela sem estar na equipe do cliente; a conta que não foi liberada continua escondida; o gestor não libera;
-- quem lê anúncios em todos os clientes não aparece para liberar; retirar tira o acesso; a pessoa é avisada.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(12);

insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, email_confirmed_at) values
  ('00000000-0000-4000-bac1-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'ge.lc@extend.test', '{"full_name":"Gerente LC"}', now()),
  ('00000000-0000-4000-bac1-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'gs.lc@extend.test', '{"full_name":"Gestor LC"}', now()),
  ('00000000-0000-4000-bac1-000000000003', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'de.lc@extend.test', '{"full_name":"Designer LC"}', now());
update public.profiles set is_active = true where email like '%.lc@extend.test';
delete from public.user_roles where user_id in (select id from public.profiles where email like '%.lc@extend.test');
insert into public.user_roles (user_id, role_id) select u, r.id from public.roles r join (values
  ('00000000-0000-4000-bac1-000000000001'::uuid, 'gerente_trafego'),
  ('00000000-0000-4000-bac1-000000000002'::uuid, 'gestor_trafego'),
  ('00000000-0000-4000-bac1-000000000003'::uuid, 'designer')) x(u, k) on r.key = x.k;

insert into public.clients (id, organization_id, name, status)
select '00000000-0000-4000-bac2-000000000001', o.id, 'Cliente LC', 'ativo' from public.organizations o
 where o.id = (select id from public.organizations order by created_at limit 1);
insert into public.ad_accounts (id, organization_id, provider, external_id, name, client_id, is_enabled)
select v.id, c.organization_id, 'meta', v.ext, v.name, c.id, true
  from public.clients c, (values
    ('00000000-0000-4000-bac3-000000000001'::uuid, 'act_lc_1', 'Conta LC 1'),
    ('00000000-0000-4000-bac3-000000000002'::uuid, 'act_lc_2', 'Conta LC 2')) v(id, ext, name)
 where c.id = '00000000-0000-4000-bac2-000000000001';
insert into public.ad_campaigns (ad_account_id, external_id, name)
values ('00000000-0000-4000-bac3-000000000001', 'cmp_lc_1', 'Campanha LC');

set local role authenticated;

-- Gestor sem liberação e fora da equipe do cliente: não vê nada.
set local request.jwt.claims = '{"sub":"00000000-0000-4000-bac1-000000000002","role":"authenticated"}';
select is((select count(*)::int from public.ad_accounts where external_id like 'act_lc_%'), 0, 'sem liberação o gestor não vê as contas');
select throws_ok($$select public.set_ad_account_access('00000000-0000-4000-bac1-000000000002', array['00000000-0000-4000-bac3-000000000001'::uuid])$$,
  '42501', null, 'o gestor não libera contas');
select throws_ok($$select * from public.ad_access_people()$$, '42501', null, 'o gestor não vê a lista de liberação');

-- Gerente libera a conta 1.
set local request.jwt.claims = '{"sub":"00000000-0000-4000-bac1-000000000001","role":"authenticated"}';
select ok((select count(*) from public.ad_access_people() where id = '00000000-0000-4000-bac1-000000000002') = 1, 'o gestor aparece para liberar');
select ok(not exists (select 1 from public.ad_access_people() where id in ('00000000-0000-4000-bac1-000000000001', '00000000-0000-4000-bac1-000000000003')),
  'gerente (vê tudo) e designer (sem anúncios) não aparecem');
select throws_ok($$select public.set_ad_account_access('00000000-0000-4000-bac1-000000000003', array['00000000-0000-4000-bac3-000000000001'::uuid])$$,
  'P0001', null, 'não libera para quem não é gestor de tráfego');
select is(public.set_ad_account_access('00000000-0000-4000-bac1-000000000002', array['00000000-0000-4000-bac3-000000000001'::uuid]), 1, 'libera a conta 1');

-- Gestor passa a ver a conta 1 e a campanha dela; a conta 2 continua escondida; foi avisado.
set local request.jwt.claims = '{"sub":"00000000-0000-4000-bac1-000000000002","role":"authenticated"}';
select is((select string_agg(name, ',') from public.ad_accounts where external_id like 'act_lc_%'), 'Conta LC 1', 'vê só a conta liberada');
select is((select count(*)::int from public.ad_campaigns where external_id = 'cmp_lc_1'), 1, 'vê as campanhas da conta liberada');
select is((select count(*)::int from public.notifications where user_id = auth.uid() and kind = 'ads_access' and body like '%Conta LC 1%'), 1,
  'o gestor é avisado da liberação');

-- Gerente retira: o gestor perde o acesso e é avisado.
set local request.jwt.claims = '{"sub":"00000000-0000-4000-bac1-000000000001","role":"authenticated"}';
select is(public.set_ad_account_access('00000000-0000-4000-bac1-000000000002', '{}'), 1, 'retira a conta 1');
set local request.jwt.claims = '{"sub":"00000000-0000-4000-bac1-000000000002","role":"authenticated"}';
select is((select count(*)::int from public.ad_accounts where external_id like 'act_lc_%'), 0, 'sem a liberação volta a não ver');

select * from finish();
rollback;
