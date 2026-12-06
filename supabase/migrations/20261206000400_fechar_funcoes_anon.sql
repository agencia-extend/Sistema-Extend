-- Revisão geral (06/12/2026), alertas de segurança do Supabase:
-- 1) Funções SECURITY DEFINER chamáveis por quem não entrou (anon). Todas conferem a sessão por dentro e recusam sem
--    login, mas a porta fica fechada também por fora (defesa em profundidade). Seguem liberadas para a equipe logada
--    (authenticated) e para o servidor (service_role). As páginas públicas (aprovação por link, proposta) não usam estas.
-- 2) Duas funções sem search_path fixo.
do $$
declare
  f record;
  names text[] := array[
    'add_delivery', 'admin_set_user_active', 'admin_set_user_role', 'apply_playbook', 'archive_client', 'can_manage_portal',
    'client_operational_summary', 'complete_onboarding', 'create_approval_link', 'create_creative_request', 'create_handoff',
    'crm_people', 'delete_marketing_date', 'duplicate_role', 'import_clients', 'import_leads', 'mark_all_notifications_read',
    'mark_prospect_places', 'marketing_calendar_clients', 'move_lead', 'move_task', 'my_permissions', 'onboarding_missing',
    'portal_approvals', 'portal_file_path', 'portal_files', 'portal_home', 'portal_people', 'portal_schedule', 'portal_strategy',
    'prospector_month_usage', 'publish_onboarding_form', 'refuse_proposal', 'review_creative', 'save_client_strategy',
    'save_content', 'save_marketing_date', 'save_proposal', 'save_recording', 'send_proposal', 'send_test_notification',
    'set_client_service', 'set_client_status', 'set_content_cover', 'set_onboarding_recipients', 'set_portal_user_active',
    'start_timer', 'stop_timer', 'undo_import', 'undo_lead_import', 'user_effective_permissions'
  ];
begin
  for f in
    select p.oid::regprocedure as sig
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname = any(names)
  loop
    execute format('revoke execute on function %s from public, anon', f.sig);
    execute format('grant execute on function %s to authenticated, service_role', f.sig);
  end loop;

  for f in
    select p.oid::regprocedure as sig
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'private' and p.proname in ('privacy_request_label', 'milestone_title')
  loop
    execute format('alter function %s set search_path = %L', f.sig, '');
  end loop;
end;
$$;

-- 3) Regras de acesso da privacidade: mesmo conteúdo, com auth.uid() calculado uma vez por consulta (alerta de desempenho).
alter policy privacy_consents_insert on public.privacy_consents with check (profile_id = (select auth.uid()));
alter policy privacy_consents_select on public.privacy_consents using (
  profile_id = (select auth.uid())
  or ((select private.has_perm('privacy.manage'))
      and exists (select 1 from public.profiles p where p.id = privacy_consents.profile_id and p.organization_id = (select private.org_id())))
);
alter policy privacy_requests_insert on public.privacy_requests with check (
  profile_id = (select auth.uid()) and organization_id = (select private.org_id()) and status = 'aberto' and response is null
);
alter policy privacy_requests_select on public.privacy_requests using (
  profile_id = (select auth.uid()) or (organization_id = (select private.org_id()) and (select private.has_perm('privacy.manage')))
);
