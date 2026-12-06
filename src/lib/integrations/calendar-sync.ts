import "server-only";
import { EXTEND_EVENT_KEY, fromGoogleEvent, isExtendEvent, type GoogleEvent } from "@/domain/calendar-google";
import { googleEventBody } from "@/domain/integrations";
import { publicEnv } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { configured } from "./config";
import { GOOGLE_SCOPES, listPrimaryEvents, primaryCalendarEvent } from "./google";
import { accessToken, markConnection, recordFailure, type StoredConnection } from "./store";

// Agenda com o Google (como no HubSystem), escopo calendar.events na agenda principal de cada pessoa:
// - eventos do sistema → agenda de cada participante conectado e de quem criou (com a marca do id do Extend);
// - eventos da pessoa no Google → google_calendar_items, que só ela vê na Agenda (sincronização incremental).
// Nunca quebra a ação de quem salvou: a falha fica registrada na conexão (Meu perfil › Conexões).

const EVENTS_SCOPE = GOOGLE_SCOPES.calendar[2];
const RECONNECT = "Reconecte o Google Agenda em Meu perfil › Conexões para ver e enviar os eventos da sua agenda.";
/** Na primeira sincronização, traz a partir de 60 dias atrás. */
const BACKFILL_DAYS = 60;

/** Conexão antiga (agenda separada) ou sem a permissão de eventos: pede para reconectar. */
async function usable(conn: StoredConnection & { scopes?: string[] }): Promise<boolean> {
  if (conn.status !== "active") return false;
  if (!(conn.scopes ?? []).includes(EVENTS_SCOPE)) {
    await markConnection(conn.id, "error", RECONNECT);
    return false;
  }
  return true;
}

async function calendarConnections(profileIds: string[]): Promise<Map<string, StoredConnection & { scopes: string[] }>> {
  if (!profileIds.length) return new Map();
  const { data } = await createAdminClient()
    .from("integration_connections")
    .select("*")
    .eq("provider", "google")
    .eq("purpose", "calendar")
    .eq("owner_kind", "user")
    .in("profile_id", profileIds);
  return new Map(((data ?? []) as (StoredConnection & { scopes: string[] })[]).map((c) => [c.profile_id!, c]));
}

/**
 * Leva um item do sistema (evento da Agenda ou reunião do cliente) para a agenda de cada pessoa: cria ou atualiza para
 * quem está em `people` e tira de quem saiu. `body` null = o item foi apagado (tira de todos).
 */
async function pushToGoogle(itemId: string, body: Record<string, unknown> | null, people: Set<string>) {
  const db = createAdminClient();
  const { data: links } = await db.from("calendar_event_links").select("profile_id, google_event_id").eq("event_id", itemId);
  const linked = new Map((links ?? []).map((l) => [l.profile_id, l.google_event_id]));
  const conns = await calendarConnections([...new Set([...people, ...linked.keys()])]);
  for (const [profileId, conn] of conns) {
    if (!(await usable(conn))) continue;
    const googleId = linked.get(profileId);
    try {
      const token = await accessToken(conn);
      if (body && people.has(profileId)) {
        let saved = googleId ? await primaryCalendarEvent(token, "PATCH", googleId, body) : null;
        // Sem vínculo, ou a pessoa apagou o evento no Google: cria de novo.
        if (!saved || saved.status >= 400) saved = await primaryCalendarEvent(token, "POST", undefined, body);
        if (saved.data.id && saved.data.id !== googleId)
          await db.from("calendar_event_links").upsert({ event_id: itemId, profile_id: profileId, connection_id: conn.id, google_event_id: saved.data.id, synced_at: new Date().toISOString() });
      } else if (googleId) {
        await primaryCalendarEvent(token, "DELETE", googleId);
        await db.from("calendar_event_links").delete().eq("event_id", itemId).eq("profile_id", profileId);
      }
    } catch (e) {
      await recordFailure(conn, e);
    }
  }
  // Vínculos de quem desconectou a agenda: só limpa.
  const gone = [...linked.keys()].filter((p) => !conns.has(p) && !people.has(p));
  if (gone.length) await db.from("calendar_event_links").delete().eq("event_id", itemId).in("profile_id", gone);
}

/** Evento da Agenda do sistema → agenda de cada participante conectado e de quem criou. */
export async function syncEventToGoogle(eventId: string) {
  if (!configured("google")) return;
  const { data: ev } = await createAdminClient()
    .from("calendar_events")
    .select("id, title, starts_at, ends_at, location, link, notes, created_by, clients(name), calendar_attendees(profile_id)")
    .eq("id", eventId)
    .maybeSingle();
  const people = ev ? new Set([...(ev.calendar_attendees ?? []).map((a) => a.profile_id), ...(ev.created_by ? [ev.created_by] : [])]) : new Set<string>();
  const client = ev ? (Array.isArray(ev.clients) ? ev.clients[0] : ev.clients) : null;
  const body = ev
    ? {
        ...googleEventBody({
          title: ev.title, startsAt: ev.starts_at, endsAt: ev.ends_at, location: ev.location, link: ev.link, notes: ev.notes,
          clientName: (client as { name: string } | null)?.name ?? null,
          url: `${publicEnv.NEXT_PUBLIC_SITE_URL}/agenda?data=${ev.starts_at.slice(0, 10)}`,
        }),
        extendedProperties: { private: { [EXTEND_EVENT_KEY]: ev.id } },
      }
    : null;
  await pushToGoogle(eventId, body, people);
}

/** Duração de uma reunião do cliente na agenda do Google (a reunião guarda só o início). */
const MEETING_MINUTES = 60;

/**
 * RF-CLI-08: reunião do cliente → agenda do Google dos participantes e de quem registrou. Só reuniões futuras entram;
 * a que já foi para a agenda continua sendo atualizada (ou sai, se for apagada ou a pessoa sair da lista).
 */
export async function syncMeetingToGoogle(meetingId: string) {
  if (!configured("google")) return;
  const db = createAdminClient();
  const { data: m } = await db.from("client_meetings").select("id, client_id, held_at, title, summary, link, participant_ids, created_by, clients(name)").eq("id", meetingId).maybeSingle();
  const { count: already } = await db.from("calendar_event_links").select("event_id", { count: "exact", head: true }).eq("event_id", meetingId);
  if (m && new Date(m.held_at).getTime() < Date.now() && !already) return; // reunião registrada depois que aconteceu
  const people = m ? new Set([...(m.participant_ids ?? []), ...(m.created_by ? [m.created_by] : [])]) : new Set<string>();
  const client = m ? ((Array.isArray(m.clients) ? m.clients[0] : m.clients) as { name: string } | null) : null;
  const body = m
    ? {
        ...googleEventBody({
          title: `${m.title} · ${client?.name ?? "cliente"}`,
          startsAt: m.held_at,
          endsAt: new Date(new Date(m.held_at).getTime() + MEETING_MINUTES * 60_000).toISOString(),
          location: null, link: m.link, notes: m.summary, clientName: client?.name ?? null,
          url: `${publicEnv.NEXT_PUBLIC_SITE_URL}/clientes/${m.client_id}/reunioes`,
        }),
        extendedProperties: { private: { [EXTEND_EVENT_KEY]: m.id } },
      }
    : null;
  await pushToGoogle(meetingId, body, people);
}

/** Traz o que mudou na agenda do Google de uma pessoa. Devolve quantos eventos entraram/mudaram/saíram. */
export async function pullGoogleCalendar(conn: StoredConnection & { scopes?: string[]; sync_token?: string | null }): Promise<number> {
  if (!(await usable(conn))) return 0;
  const db = createAdminClient();
  let changed = 0;
  try {
    const token = await accessToken(conn);
    let syncToken = conn.sync_token ?? undefined;
    let pageToken: string | undefined;
    let nextSync: string | undefined;
    const timeMin = new Date(Date.now() - BACKFILL_DAYS * 86_400_000).toISOString();
    for (let guard = 0; guard < 20; guard++) {
      const res = await listPrimaryEvents<GoogleEvent>(token, { syncToken, timeMin, pageToken });
      if (res.status === 410) {
        // syncToken vencido: recomeça do zero (apaga o que tinha para não ficar evento fantasma).
        await db.from("google_calendar_items").delete().eq("connection_id", conn.id);
        syncToken = undefined;
        pageToken = undefined;
        continue;
      }
      if (res.status >= 300) throw Object.assign(new Error(`google_list_${res.status}`), { status: res.status });
      const gone: string[] = [];
      const rows = [];
      for (const g of res.data.items ?? []) {
        if (isExtendEvent(g)) continue; // evento do próprio sistema: já aparece na Agenda
        const item = fromGoogleEvent(g);
        if (!item) {
          if (g.status === "cancelled" && g.id) gone.push(g.id);
          continue;
        }
        rows.push({
          organization_id: conn.organization_id, profile_id: conn.profile_id!, connection_id: conn.id,
          google_event_id: item.googleEventId, title: item.title, starts_at: item.startsAt, ends_at: item.endsAt, all_day: item.allDay,
          location: item.location, meet_url: item.meetUrl, html_link: item.htmlLink, google_updated_at: item.googleUpdatedAt, synced_at: new Date().toISOString(),
        });
      }
      if (rows.length) {
        const { error } = await db.from("google_calendar_items").upsert(rows, { onConflict: "profile_id,google_event_id" });
        if (error) throw error;
      }
      if (gone.length) await db.from("google_calendar_items").delete().eq("profile_id", conn.profile_id!).in("google_event_id", gone);
      changed += rows.length + gone.length;
      pageToken = res.data.nextPageToken;
      nextSync = res.data.nextSyncToken ?? nextSync;
      if (!pageToken) break;
    }
    await db.from("integration_connections")
      .update({ sync_token: nextSync ?? conn.sync_token ?? null, last_synced_at: new Date().toISOString(), status: "active", last_error: null })
      .eq("id", conn.id);
  } catch (e) {
    await recordFailure(conn, e);
  }
  return changed;
}

/** Ao abrir a Agenda: atualiza a agenda do Google da pessoa se a última vez foi há mais de 2 minutos. */
export async function pullMyCalendarIfStale(profileId: string): Promise<void> {
  if (!configured("google")) return;
  const conns = await calendarConnections([profileId]);
  const conn = conns.get(profileId) as (StoredConnection & { scopes: string[]; last_synced_at?: string | null }) | undefined;
  if (!conn) return;
  if (conn.last_synced_at && Date.now() - new Date(conn.last_synced_at).getTime() < 120_000) return;
  await pullGoogleCalendar(conn);
}

/** Rotina de 15 minutos: todas as agendas conectadas, das mais atrasadas para as mais recentes, dentro do tempo. */
export async function pullAllCalendars(budgetMs = 45_000): Promise<{ total: number; done: number; changed: number }> {
  if (!configured("google")) return { total: 0, done: 0, changed: 0 };
  const { data } = await createAdminClient()
    .from("integration_connections")
    .select("*")
    .eq("provider", "google")
    .eq("purpose", "calendar")
    .eq("owner_kind", "user")
    .eq("status", "active")
    .order("last_synced_at", { ascending: true, nullsFirst: true });
  const conns = (data ?? []) as (StoredConnection & { scopes: string[] })[];
  const deadline = Date.now() + budgetMs;
  let done = 0;
  let changed = 0;
  for (const c of conns) {
    if (Date.now() > deadline) break;
    changed += await pullGoogleCalendar(c);
    done++;
  }
  return { total: conns.length, done, changed };
}
