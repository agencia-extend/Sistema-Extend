// Google Ads → mesmas tabelas da Meta (RF-ADS-03/08). Regras puras, sem rede.
//
// - Situação: ENABLED → ACTIVE, PAUSED → PAUSED, REMOVED → DELETED (o painel, os filtros e os alertas
//   usam a situação da Meta). Anúncio com política DISAPPROVED fica DISAPPROVED (entra nas reprovações).
// - Objetivo: GOOGLE_<tipo de canal> (ex.: GOOGLE_SEARCH). O resultado de uma campanha do Google é a
//   conversão (gravada em "leads", com o valor em purchase_value_cents para o ROAS); sem conversões,
//   o resultado é o clique.
// - Dinheiro: o Google manda micros (1 real = 1.000.000); o sistema guarda centavos.

export const microsToCents = (micros: string | number | null | undefined): number | null => {
  if (micros === null || micros === undefined || micros === "") return null;
  const n = Number(micros);
  return Number.isFinite(n) ? Math.round(n / 10_000) : null;
};

export function googleStatus(status: string | null | undefined): string | null {
  switch ((status ?? "").toUpperCase()) {
    case "ENABLED":
      return "ACTIVE";
    case "PAUSED":
      return "PAUSED";
    case "REMOVED":
      return "DELETED";
    default:
      return status ? status.toUpperCase() : null;
  }
}

/** Situação do anúncio: reprovado pela política vence a situação de entrega. */
export function googleAdStatus(status: string | null | undefined, approval: string | null | undefined): string | null {
  if ((approval ?? "").toUpperCase() === "DISAPPROVED") return "DISAPPROVED";
  return googleStatus(status);
}

export const googleObjective = (channel: string | null | undefined) => (channel ? `GOOGLE_${channel.toUpperCase()}` : "GOOGLE");

export const isGoogleObjective = (objective: string | null | undefined) => (objective ?? "").toUpperCase().startsWith("GOOGLE");

/**
 * Início/fim da campanha (campaign.start_date_time, "AAAA-MM-DD HH:MM:SS" no fuso da conta) como instante ISO.
 * O Google usa 2037-12-30 para "sem data de término": vira null.
 */
export function googleCampaignDate(value: string | null | undefined, timeZone: string | null | undefined): string | null {
  const m = value?.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?$/);
  if (!m || m[1] === "2037") return null;
  const [y, mo, d, h = "0", mi = "0", s = "0"] = m.slice(1);
  const asUtc = Date.UTC(+y, +mo - 1, +d, +h, +mi, +s);
  let offset = 0;
  try {
    // Diferença entre o relógio do fuso e o UTC naquele instante (sem biblioteca de fuso).
    const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: timeZone || "America/Sao_Paulo", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
      .formatToParts(new Date(asUtc)).map((p) => [p.type, p.value]));
    offset = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second) - asUtc;
  } catch {
    offset = -3 * 3600_000;
  }
  return new Date(asUtc - offset).toISOString();
}

/** Data do Google (AAAA-MM-DD) sem fuso: a conta já responde no fuso dela. */
export const gaqlDate = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export type GoogleMetrics = {
  costMicros?: string | number;
  impressions?: string | number;
  clicks?: string | number;
  conversions?: string | number;
  conversionsValue?: string | number;
};

/** Números de um dia no formato de ad_insights_daily. Conversões fracionadas (atribuição) são arredondadas. */
export function googleInsight(m: GoogleMetrics | undefined) {
  const num = (v: unknown) => {
    const n = Number(v ?? 0);
    return Number.isFinite(n) ? n : 0;
  };
  const clicks = Math.round(num(m?.clicks));
  return {
    spend_cents: microsToCents(m?.costMicros) ?? 0,
    impressions: Math.round(num(m?.impressions)),
    reach: 0,
    clicks,
    link_clicks: clicks,
    leads: Math.round(num(m?.conversions)),
    messages: 0,
    purchases: 0,
    purchase_value_cents: Math.round(num(m?.conversionsValue) * 100),
    landing_page_views: 0,
    video_views: 0,
    thruplays: 0,
  };
}

// --- Palavras-chave e termos de pesquisa (RF-ADS-08), consultados na hora no Google Ads -----------------------

export type KeywordMetrics = { impressions: number; clicks: number; costCents: number; conversions: number };

export const MATCH_LABEL: Record<string, string> = { EXACT: "Exata", PHRASE: "Frase", BROAD: "Ampla" };
export const KEYWORD_STATUS_LABEL: Record<string, string> = { ENABLED: "Ativa", PAUSED: "Pausada", REMOVED: "Removida" };
/** Termo de pesquisa: já virou palavra-chave, foi negativado, os dois, ou ainda não. */
export const TERM_STATUS_LABEL: Record<string, string> = { ADDED: "Já é palavra-chave", EXCLUDED: "Negativado", ADDED_EXCLUDED: "Palavra-chave e negativado", NONE: "Novo" };

export function keywordMetrics(m: GoogleMetrics | undefined): KeywordMetrics {
  const num = (v: unknown) => {
    const n = Number(v ?? 0);
    return Number.isFinite(n) ? n : 0;
  };
  return { impressions: Math.round(num(m?.impressions)), clicks: Math.round(num(m?.clicks)), costCents: microsToCents(m?.costMicros) ?? 0, conversions: Math.round(num(m?.conversions) * 100) / 100 };
}

/** CTR (%) e custo por clique/conversão a partir das métricas (null quando não dá para calcular). */
export function keywordKpis(m: KeywordMetrics) {
  return {
    ctr: m.impressions ? (m.clicks / m.impressions) * 100 : null,
    cpcCents: m.clicks ? Math.round(m.costCents / m.clicks) : null,
    cpaCents: m.conversions ? Math.round(m.costCents / m.conversions) : null,
  };
}

/** O mesmo termo vem uma vez por palavra-chave que o acionou: soma por grupo + termo, mais impressões primeiro. */
export function mergeSearchTerms<T extends { term: string; adGroupId: string } & KeywordMetrics>(rows: T[]): T[] {
  const merged = new Map<string, T>();
  for (const r of rows) {
    const k = `${r.adGroupId}~${r.term}`;
    const prev = merged.get(k);
    if (!prev) merged.set(k, { ...r });
    else {
      prev.impressions += r.impressions;
      prev.clicks += r.clicks;
      prev.costCents += r.costCents;
      prev.conversions = Math.round((prev.conversions + r.conversions) * 100) / 100;
    }
  }
  return [...merged.values()].sort((a, b) => b.impressions - a.impressions || b.clicks - a.clicks);
}

export const MATCH_TYPES = ["EXACT", "PHRASE", "BROAD"] as const;
export type MatchTypeKey = (typeof MATCH_TYPES)[number];

/**
 * Texto de palavra-chave aceito pelo Google: sem os sinais de correspondência ([ ] " +), sem caracteres proibidos,
 * espaços normalizados, até 10 palavras e 80 caracteres. Devolve o erro em português quando não dá para usar.
 */
export function cleanKeyword(raw: string): { text: string } | { error: string } {
  const text = raw.replace(/[[\]"+]/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
  if (!text) return { error: "Escreva a palavra-chave." };
  if (/[!@%^*()={};~`<>?\|,]/.test(text)) return { error: "A palavra-chave tem caracteres que o Google não aceita. Use só letras, números e espaços." };
  if (text.split(" ").length > 10 || text.length > 80) return { error: "A palavra-chave é longa demais (até 10 palavras e 80 caracteres)." };
  return { text };
}

/** Concorrência do Planejador em português. */
export const COMPETITION_LABEL: Record<string, string> = { LOW: "Baixa", MEDIUM: "Média", HIGH: "Alta", UNSPECIFIED: "—", UNKNOWN: "—" };
