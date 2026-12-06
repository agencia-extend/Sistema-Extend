-- Google Drive da agência (RF-ARQ-01/02/04): conexão "drive" só do Google e da agência; pastas guardadas fora do
-- alcance do navegador; a pasta do cliente aparece para quem vê o cliente e só com a conexão ativa; anexo do Drive é
-- link; a rotina diária avisa a administração (não o tráfego) quando o Drive para.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(11);

-- Banco único: uma conexão real do Drive pode existir; o teste trabalha sem ela (tudo volta no rollback).
delete from public.integration_connections where purpose = 'drive';

insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, email_confirmed_at) values
  ('00000000-0000-4000-bd01-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'ad.gd@extend.test', '{"full_name":"Admin GD"}', now()),
  ('00000000-0000-4000-bd01-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'de.gd@extend.test', '{"full_name":"Designer GD"}', now());
update public.profiles set is_active = true where email like '%.gd@extend.test';
delete from public.user_roles where user_id in (select id from public.profiles where email like '%.gd@extend.test');
insert into public.user_roles (user_id, role_id) select u, r.id from public.roles r join (values
  ('00000000-0000-4000-bd01-000000000001'::uuid, 'admin'), ('00000000-0000-4000-bd01-000000000002'::uuid, 'designer')) x(u, k) on r.key = x.k;

insert into public.clients (id, organization_id, name, status)
select '00000000-0000-4000-bd02-000000000001', id, 'Cliente GD', 'ativo' from public.organizations order by created_at limit 1;

select throws_ok($$insert into public.integration_connections (organization_id, provider, purpose, owner_kind, token_enc) select id, 'meta', 'drive', 'agency', 'x' from public.organizations order by created_at limit 1$$,
  '23514', null, 'Drive só pelo Google');
select throws_ok($$insert into public.integration_connections (organization_id, provider, purpose, owner_kind, profile_id, token_enc) select id, 'google', 'drive', 'user', '00000000-0000-4000-bd01-000000000001', 'x' from public.organizations order by created_at limit 1$$,
  '23514', null, 'Drive só da agência');

insert into public.integration_connections (id, organization_id, provider, purpose, owner_kind, account_name, token_enc, refresh_token_enc, scopes)
select '00000000-0000-4000-bd03-000000000001', id, 'google', 'drive', 'agency', 'extend@gmail.com', 'iv.tag.x', 'iv.tag.y', '{https://www.googleapis.com/auth/drive.file}'
  from public.organizations order by created_at limit 1;
select ok(exists (select 1 from public.integration_connections where id = '00000000-0000-4000-bd03-000000000001'), 'conexão do Drive da agência pelo Google');

insert into public.drive_folders (organization_id, connection_id, client_id, path, folder_id)
select c.organization_id, '00000000-0000-4000-bd03-000000000001', c.id, v.path, v.folder
  from public.clients c, (values ('', 'PastaClienteGD_0001'), ('Vídeos', 'PastaVideosGD_00001')) v(path, folder)
 where c.id = '00000000-0000-4000-bd02-000000000001';
select throws_ok($$insert into public.drive_folders (organization_id, connection_id, client_id, path, folder_id) select organization_id, '00000000-0000-4000-bd03-000000000001', id, 'Artes', 'id com espaço' from public.clients where id = '00000000-0000-4000-bd02-000000000001'$$,
  '23514', null, 'id de pasta do Drive validado');

insert into public.tasks (id, organization_id, client_id, type, title, status)
select '00000000-0000-4000-bd04-000000000001', organization_id, id, 'video', 'Vídeo GD', 'pendente' from public.clients where id = '00000000-0000-4000-bd02-000000000001';
select throws_ok($$insert into public.task_attachments (task_id, kind, name, storage_path, drive_file_id) values ('00000000-0000-4000-bd04-000000000001', 'arquivo', 'x', 'tarefas/x', 'ArquivoGD_00000001')$$,
  '23514', null, 'arquivo do Drive é anexo do tipo link');

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-bd01-000000000001","role":"authenticated"}';
select is(public.client_drive_folder('00000000-0000-4000-bd02-000000000001'), 'PastaClienteGD_0001', 'quem vê o cliente recebe a pasta dele');
select throws_ok($$select count(*) from public.drive_folders$$, '42501', null, 'o navegador não lê a tabela de pastas');
insert into public.task_attachments (task_id, kind, name, url, drive_file_id, uploaded_by)
values ('00000000-0000-4000-bd04-000000000001', 'link', 'video.mp4', 'https://drive.google.com/file/d/ArquivoGD_00000001/view', 'ArquivoGD_00000001', '00000000-0000-4000-bd01-000000000001');
select is((select drive_file_id from public.task_attachments where task_id = '00000000-0000-4000-bd04-000000000001'), 'ArquivoGD_00000001', 'anexo do Drive no card');

set local request.jwt.claims = '{"sub":"00000000-0000-4000-bd01-000000000002","role":"authenticated"}';
select is(public.client_drive_folder('00000000-0000-4000-bd02-000000000001'), null, 'quem não vê o cliente não recebe a pasta');

reset role;
update public.integration_connections set status = 'expired', last_error = 'A conexão com o Google Drive expirou.' where id = '00000000-0000-4000-bd03-000000000001';
select private.integrations_tick();
select is((select count(*)::int from public.notifications where user_id = '00000000-0000-4000-bd01-000000000001' and kind = 'system' and title = 'Conexão com o Google Drive parou'), 1,
  'Drive parado avisa a administração');
select is((select count(*)::int from public.ad_alerts where kind = 'conexao' and subject = '00000000-0000-4000-bd03-000000000001'), 0,
  'Drive parado não vira alerta de anúncios');

select * from finish();
rollback;
