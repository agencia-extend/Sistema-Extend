-- Revisão de 06/12/2026: quem não entrou (anon) não chama as funções do sistema; a equipe logada continua chamando;
-- nenhuma função SECURITY DEFINER do schema public fica aberta a anon sem estar na lista de páginas públicas.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(5);

select ok(not has_function_privilege('anon', 'public.my_permissions()', 'execute'), 'anon não chama my_permissions');
select ok(has_function_privilege('authenticated', 'public.my_permissions()', 'execute'), 'a equipe logada chama my_permissions');
select ok(not exists (select 1 from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = 'move_task' and has_function_privilege('anon', p.oid, 'execute')),
  'anon não move demanda');
select is(
  (select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prosecdef and has_function_privilege('anon', p.oid, 'execute')
      and p.proname = any (array['add_delivery', 'create_handoff', 'save_proposal', 'set_client_status', 'portal_home'])),
  0, 'funções de escrita e da área do cliente fechadas para anon');
select is(
  (select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'private' and p.proname in ('privacy_request_label', 'milestone_title')
      and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) c where c like 'search_path=%')),
  0, 'search_path fixo nas funções apontadas');

select * from finish();
rollback;
