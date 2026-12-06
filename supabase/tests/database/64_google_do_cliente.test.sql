-- Estrutura do cliente: conexão do Google por cliente (como o Facebook do cliente); links por plataforma (gerar o do
-- Google não cancela o do Facebook e vice-versa); quem não cuida do tráfego do cliente não gera link.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(7);

insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, email_confirmed_at) values
  ('00000000-0000-4000-bf11-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'ad.gc@extend.test', '{"full_name":"Admin GC"}', now()),
  ('00000000-0000-4000-bf11-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'de.gc@extend.test', '{"full_name":"Designer GC"}', now());
update public.profiles set is_active = true where email like '%.gc@extend.test';
delete from public.user_roles where user_id in (select id from public.profiles where email like '%.gc@extend.test');
insert into public.user_roles (user_id, role_id) select u, r.id from public.roles r join (values
  ('00000000-0000-4000-bf11-000000000001'::uuid, 'admin'), ('00000000-0000-4000-bf11-000000000002'::uuid, 'designer')) x(u, k) on r.key = x.k;
insert into public.clients (id, organization_id, name, status)
select '00000000-0000-4000-bf12-000000000001', id, 'Cliente GC', 'ativo' from public.organizations order by created_at limit 1;

select lives_ok($$insert into public.integration_connections (organization_id, provider, purpose, owner_kind, client_id, token_enc, scopes)
  select organization_id, 'google', 'ads', 'client', id, 'x', '{https://www.googleapis.com/auth/adwords}' from public.clients where id = '00000000-0000-4000-bf12-000000000001'$$,
  'Google do cliente é aceito');
select throws_ok($$insert into public.integration_connections (organization_id, provider, purpose, owner_kind, client_id, token_enc)
  select organization_id, 'google', 'drive', 'client', id, 'x' from public.clients where id = '00000000-0000-4000-bf12-000000000001'$$,
  '23514', null, 'conexão do cliente é só de anúncios');

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-bf11-000000000001","role":"authenticated"}';
select ok(public.create_client_connect_link('00000000-0000-4000-bf12-000000000001', repeat('a', 64), 7, 'meta') is not null, 'link do Facebook');
select ok(public.create_client_connect_link('00000000-0000-4000-bf12-000000000001', repeat('b', 64), 7, 'google') is not null, 'link do Google');
select is((select count(*)::int from public.client_connect_links where client_id = '00000000-0000-4000-bf12-000000000001' and revoked_at is null), 2,
  'um link aberto por plataforma: o do Google não cancela o do Facebook');
select throws_ok($$select public.create_client_connect_link('00000000-0000-4000-bf12-000000000001', repeat('c', 64), 7, 'tiktok')$$, '22023', null, 'plataforma inválida');

set local request.jwt.claims = '{"sub":"00000000-0000-4000-bf11-000000000002","role":"authenticated"}';
select throws_ok($$select public.create_client_connect_link('00000000-0000-4000-bf12-000000000001', repeat('d', 64), 7, 'google')$$, '42501', null, 'quem não cuida do tráfego não gera link');

select * from finish();
rollback;
