-- Agenda com o Google: os eventos do Google de cada pessoa são só dela (nem admin vê os dos outros) e só o
-- servidor grava; a rotina de 15 minutos está agendada.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(5);

insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, email_confirmed_at) values
  ('00000000-0000-4000-be01-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'um.ag@extend.test', '{"full_name":"Um AG"}', now()),
  ('00000000-0000-4000-be01-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'ad.ag@extend.test', '{"full_name":"Admin AG"}', now());
update public.profiles set is_active = true where email like '%.ag@extend.test';
delete from public.user_roles where user_id in (select id from public.profiles where email like '%.ag@extend.test');
insert into public.user_roles (user_id, role_id) select u, r.id from public.roles r join (values
  ('00000000-0000-4000-be01-000000000001'::uuid, 'designer'), ('00000000-0000-4000-be01-000000000002'::uuid, 'admin')) x(u, k) on r.key = x.k;

insert into public.integration_connections (id, organization_id, provider, purpose, owner_kind, profile_id, account_name, token_enc, refresh_token_enc, scopes)
select '00000000-0000-4000-be02-000000000001', organization_id, 'google', 'calendar', 'user', id, 'um@gmail.com', 'iv.tag.x', 'iv.tag.y', '{https://www.googleapis.com/auth/calendar.events}'
  from public.profiles where id = '00000000-0000-4000-be01-000000000001';
insert into public.google_calendar_items (organization_id, profile_id, connection_id, google_event_id, title, starts_at, ends_at)
select organization_id, id, '00000000-0000-4000-be02-000000000001', 'evtAG001', 'Dentista', now(), now() + interval '1 hour'
  from public.profiles where id = '00000000-0000-4000-be01-000000000001';

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-be01-000000000001","role":"authenticated"}';
select is((select title from public.google_calendar_items where google_event_id = 'evtAG001'), 'Dentista', 'a pessoa vê o seu evento do Google');
select throws_ok($$insert into public.google_calendar_items (organization_id, profile_id, connection_id, google_event_id, title, starts_at, ends_at) select organization_id, id, '00000000-0000-4000-be02-000000000001', 'evtAG002', 'x', now(), now() from public.profiles where id = auth.uid()$$,
  '42501', null, 'só o servidor grava os eventos do Google');

set local request.jwt.claims = '{"sub":"00000000-0000-4000-be01-000000000002","role":"authenticated"}';
select is((select count(*)::int from public.google_calendar_items where google_event_id = 'evtAG001'), 0, 'nem o admin vê a agenda pessoal dos outros');

reset role;
select ok(exists (select 1 from cron.job where jobname = 'extend-agenda-google' and schedule = '*/15 * * * *'), 'sincronização a cada 15 minutos');
delete from public.integration_connections where id = '00000000-0000-4000-be02-000000000001';
select is((select count(*)::int from public.google_calendar_items where google_event_id = 'evtAG001'), 0, 'desconectar apaga os eventos trazidos');

select * from finish();
rollback;
