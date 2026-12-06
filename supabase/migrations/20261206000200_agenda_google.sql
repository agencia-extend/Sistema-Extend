-- Agenda com o Google (como no HubSystem): a conexão "calendar" passa a usar a agenda principal da pessoa
-- (escopo calendar.events). Os eventos do sistema vão para a agenda dela; os eventos dela no Google aparecem
-- na Agenda do sistema só para ela (google_calendar_items), atualizados por sincronização incremental.

alter table public.integration_connections
  add column sync_token text,
  add column last_synced_at timestamptz;

create table public.google_calendar_items (
  id                uuid primary key default gen_random_uuid(),
  organization_id   uuid not null references public.organizations (id) on delete cascade,
  profile_id        uuid not null references public.profiles (id) on delete cascade,
  connection_id     uuid not null references public.integration_connections (id) on delete cascade,
  google_event_id   text not null check (google_event_id ~ '^[A-Za-z0-9_-]{1,1024}$'),
  title             text not null check (char_length(title) between 1 and 200),
  starts_at         timestamptz not null,
  ends_at           timestamptz not null,
  all_day           boolean not null default false,
  location          text check (char_length(location) <= 300),
  meet_url          text check (char_length(meet_url) <= 500),
  html_link         text check (char_length(html_link) <= 1000),
  google_updated_at timestamptz,
  synced_at         timestamptz not null default now(),
  unique (profile_id, google_event_id),
  check (ends_at >= starts_at)
);
create index google_calendar_items_range on public.google_calendar_items (profile_id, starts_at);
alter table public.google_calendar_items enable row level security;
-- A agenda do Google é pessoal: cada pessoa vê só a sua. Escrita só pelo servidor (sincronização).
create policy google_calendar_items_select on public.google_calendar_items for select to authenticated
  using (profile_id = (select auth.uid()));
revoke all on public.google_calendar_items from anon, authenticated;
grant select on public.google_calendar_items to authenticated;

-- A cada 15 minutos: traz o que mudou no Google de quem conectou a agenda.
select cron.schedule('extend-agenda-google', '*/15 * * * *', $$select private.call_job('agenda-google')$$);
