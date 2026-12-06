// Agenda com o Google: conversão dos eventos da agenda principal da pessoa (regras puras, sem rede).

/** Marca gravada nos eventos que o sistema cria no Google (não voltam como evento pessoal). */
export const EXTEND_EVENT_KEY = "extendEventId";

export type GoogleEvent = {
  id: string;
  status?: string;
  updated?: string;
  summary?: string;
  location?: string;
  hangoutLink?: string;
  htmlLink?: string;
  start?: { dateTime?: string; date?: string };
  end?: { dateTime?: string; date?: string };
  extendedProperties?: { private?: Record<string, string> };
};

export type GoogleItem = {
  googleEventId: string;
  title: string;
  startsAt: string;
  endsAt: string;
  allDay: boolean;
  location: string | null;
  meetUrl: string | null;
  htmlLink: string | null;
  googleUpdatedAt: string | null;
};

const ID = /^[A-Za-z0-9_-]{1,1024}$/;
const isUrl = (u: string | undefined, max: number) => (u && /^https:\/\//.test(u) && u.length <= max ? u : null);

/** Evento criado pelo sistema (tem a marca com o id do evento do Extend). */
export function isExtendEvent(g: GoogleEvent): boolean {
  return Boolean(g.extendedProperties?.private?.[EXTEND_EVENT_KEY]);
}

/**
 * Evento do Google → item da agenda pessoal. Dia inteiro vira 00:00 do primeiro dia até 00:00 do dia seguinte ao
 * último (fim exclusivo, como no Google), em São Paulo. Formato inesperado → null (dado externo não entra).
 */
export function fromGoogleEvent(g: GoogleEvent): GoogleItem | null {
  if (!g.id || !ID.test(g.id) || g.status === "cancelled") return null;
  const allDay = Boolean(g.start?.date);
  const startsAt = allDay ? `${g.start!.date}T00:00:00-03:00` : g.start?.dateTime;
  const endsAt = allDay ? `${g.end?.date ?? g.start!.date}T00:00:00-03:00` : g.end?.dateTime;
  if (!startsAt || !endsAt) return null;
  const s = new Date(startsAt);
  const e = new Date(endsAt);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime()) || e < s) return null;
  return {
    googleEventId: g.id,
    title: (g.summary?.trim() || "(sem título)").slice(0, 200),
    startsAt: s.toISOString(),
    endsAt: e.toISOString(),
    allDay,
    location: g.location?.trim().slice(0, 300) || null,
    meetUrl: isUrl(g.hangoutLink, 500),
    htmlLink: isUrl(g.htmlLink, 1000),
    googleUpdatedAt: g.updated && !Number.isNaN(new Date(g.updated).getTime()) ? new Date(g.updated).toISOString() : null,
  };
}
