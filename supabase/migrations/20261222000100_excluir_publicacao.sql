-- Excluir do Facebook/Instagram um post que o sistema publicou (pedido do Henrique, 21/12/2026).
-- O servidor apaga na Meta e depois marca aqui: situação "excluido", quem excluiu e quando. O link sai do conteúdo
-- do cronograma e quem programou o post é avisado (se não foi quem excluiu).

alter table public.post_schedules drop constraint post_schedules_status_check;
alter table public.post_schedules add constraint post_schedules_status_check
  check (status in ('agendado', 'publicando', 'publicado', 'erro', 'cancelado', 'excluido'));
alter table public.post_schedules
  add column deleted_at timestamptz,
  add column deleted_by uuid references public.profiles (id) on delete set null;

-- Confere se a pessoa pode excluir e devolve o que o servidor precisa para apagar na Meta.
create or replace function public.post_for_delete(p_id uuid)
returns table (profile_id uuid, external_id text, format text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.post_schedules;
begin
  select * into v from public.post_schedules where id = p_id and organization_id = private.org_id();
  if v.id is null then raise exception 'Publicação não encontrada.' using errcode = 'P0002'; end if;
  if not private.can_client('content.publish', v.client_id) then raise exception 'Você não tem permissão para esta publicação.' using errcode = '42501'; end if;
  if v.status <> 'publicado' or v.external_id is null then raise exception 'Só dá para excluir uma publicação que já saiu.' using errcode = 'P0001'; end if;
  if v.format = 'stories' then raise exception 'Stories somem sozinhos em 24 horas e não podem ser excluídos pelo sistema.' using errcode = 'P0001'; end if;
  return query select v.profile_id, v.external_id, v.format;
end;
$$;

-- Depois que a Meta apagou: marca como excluída, tira o link do conteúdo e avisa quem programou.
create or replace function public.mark_post_deleted(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.post_schedules;
  v_profile text;
  v_client text;
  v_actor uuid := auth.uid();
begin
  select * into v from public.post_schedules where id = p_id and organization_id = private.org_id() for update;
  if v.id is null then raise exception 'Publicação não encontrada.' using errcode = 'P0002'; end if;
  if not private.can_client('content.publish', v.client_id) then raise exception 'Você não tem permissão para esta publicação.' using errcode = '42501'; end if;
  if v.status <> 'publicado' then raise exception 'Só dá para excluir uma publicação que já saiu.' using errcode = 'P0001'; end if;

  update public.post_schedules set status = 'excluido', deleted_at = now(), deleted_by = v_actor where id = p_id;
  if v.task_id is not null and v.permalink is not null then
    update public.task_content set post_url = null, updated_at = now() where task_id = v.task_id and post_url = v.permalink;
  end if;

  select coalesce('@' || p.username, p.name) into v_profile from public.social_profiles p where p.id = v.profile_id;
  select c.name into v_client from public.clients c where c.id = v.client_id;
  perform private.log_event('post_deleted', 'post_schedules', v.id::text,
    jsonb_build_object('profile', v_profile, 'permalink', v.permalink), v.organization_id);
  if v.created_by is not null and v.created_by is distinct from v_actor then
    perform public.notify_users(array[v.created_by], 'post', 'Publicação excluída de ' || v_profile,
      v_client || ': o post foi apagado da rede pelo sistema.', '/clientes/' || v.client_id || '/redes#programacao',
      'post:' || v.id || ':excluido', v_actor);
  end if;
end;
$$;

revoke all on function public.post_for_delete(uuid), public.mark_post_deleted(uuid) from public, anon;
grant execute on function public.post_for_delete(uuid), public.mark_post_deleted(uuid) to authenticated;
