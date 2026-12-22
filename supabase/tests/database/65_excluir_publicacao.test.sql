-- Excluir publicação que já saiu: quem pode, o que pode (não agendado, não Stories), situação, link e aviso.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(10);

insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, email_confirmed_at) values
  ('00000000-0000-4000-bf07-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'ana.ex@extend.test', '{"full_name":"Ana EX"}', now()),
  ('00000000-0000-4000-bf07-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'bia.ex@extend.test', '{"full_name":"Bia EX"}', now()),
  ('00000000-0000-4000-bf07-000000000003', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'caio.ex@extend.test', '{"full_name":"Caio EX"}', now());
update public.profiles set is_active = true where email like '%.ex@extend.test';
delete from public.user_roles where user_id in (select id from public.profiles where email like '%.ex@extend.test');
insert into public.user_roles (user_id, role_id) select u, r.id from public.roles r join (values
  ('00000000-0000-4000-bf07-000000000001'::uuid, 'social_media'), ('00000000-0000-4000-bf07-000000000002'::uuid, 'social_media'),
  ('00000000-0000-4000-bf07-000000000003'::uuid, 'social_media')) x(u, k) on r.key = x.k;
insert into public.clients (id, organization_id, name, status)
select '00000000-0000-4000-bf17-000000000001', id, 'EX Padaria', 'ativo' from public.organizations order by created_at limit 1;
-- Ana e Bia são do conteúdo do cliente; Caio não.
insert into public.client_members (client_id, sector_id, profile_id)
select '00000000-0000-4000-bf17-000000000001', s.id, x.u from public.sectors s join (values
  ('conteudo', '00000000-0000-4000-bf07-000000000001'::uuid), ('conteudo', '00000000-0000-4000-bf07-000000000002'::uuid)) x(k, u) on s.key = x.k;
insert into public.social_profiles (id, organization_id, platform, external_id, name, username, client_id)
select '00000000-0000-4000-bf37-000000000001', id, 'instagram', 'ig9201', 'EX Padaria', 'ex_padaria', '00000000-0000-4000-bf17-000000000001'
  from public.organizations order by created_at limit 1;
-- Publicado (por Ana), Stories publicado e um ainda agendado.
insert into public.post_schedules (id, organization_id, client_id, profile_id, format, caption, images, scheduled_at, status, external_id, permalink, created_by)
select x.id, o.id, '00000000-0000-4000-bf17-000000000001', '00000000-0000-4000-bf37-000000000001', x.f, 'Pão', array['clientes/00000000-0000-4000-bf17-000000000001/publicacoes/a.jpg'],
       now() - interval '1 hour', x.s, x.e, x.l, '00000000-0000-4000-bf07-000000000001'
  from (select id from public.organizations order by created_at limit 1) o, (values
  ('00000000-0000-4000-bf47-000000000001'::uuid, 'feed', 'publicado', '1789', 'https://www.instagram.com/p/EX1/'),
  ('00000000-0000-4000-bf47-000000000002'::uuid, 'stories', 'publicado', '1790', null),
  ('00000000-0000-4000-bf47-000000000003'::uuid, 'feed', 'agendado', null, null)) x(id, f, s, e, l);

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-bf07-000000000003","role":"authenticated"}';
select throws_ok($$select * from public.post_for_delete('00000000-0000-4000-bf47-000000000001')$$, '42501', null, 'quem não é do cliente não exclui');
select throws_ok($$select public.mark_post_deleted('00000000-0000-4000-bf47-000000000001')$$, '42501', null, 'nem marca como excluída');

set local request.jwt.claims = '{"sub":"00000000-0000-4000-bf07-000000000002","role":"authenticated"}';
select is((select external_id from public.post_for_delete('00000000-0000-4000-bf47-000000000001')), '1789', 'social media do cliente recebe o id para apagar na Meta');
select throws_ok($$select * from public.post_for_delete('00000000-0000-4000-bf47-000000000003')$$, 'P0001', 'Só dá para excluir uma publicação que já saiu.', 'agendado não se exclui (cancela)');
select throws_ok($$select * from public.post_for_delete('00000000-0000-4000-bf47-000000000002')$$, 'P0001',
  'Stories somem sozinhos em 24 horas e não podem ser excluídos pelo sistema.', 'Stories não se exclui');
select lives_ok($$select public.mark_post_deleted('00000000-0000-4000-bf47-000000000001')$$, 'marca como excluída');
select is((select status || '/' || (deleted_by = '00000000-0000-4000-bf07-000000000002')::text from public.post_schedules where id = '00000000-0000-4000-bf47-000000000001'),
  'excluido/true', 'fica excluída, com quem excluiu');
select throws_ok($$select public.mark_post_deleted('00000000-0000-4000-bf47-000000000001')$$, 'P0001', 'Só dá para excluir uma publicação que já saiu.', 'não exclui duas vezes');
reset role;
set local request.jwt.claims = '';

select is((select title from public.notifications where user_id = '00000000-0000-4000-bf07-000000000001' and kind = 'post'), 'Publicação excluída de @ex_padaria', 'quem programou é avisado');
select is((select count(*)::int from public.audit_logs where action = 'post_deleted' and entity_id = '00000000-0000-4000-bf47-000000000001'), 1, 'fica no registro');

select * from finish();
rollback;
