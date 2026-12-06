// Criação de campanha na Meta pelo sistema (como no HubSystem): campanha → conjunto (público) → criativo → anúncio.
// Regras puras: objetivo, público (targeting) e o que o formulário precisa ter.

export type CreateObjective = "whatsapp" | "trafego" | "alcance";

export const CREATE_OBJECTIVES: { key: CreateObjective; title: string; detail: string }[] = [
  { key: "whatsapp", title: "Mensagens no WhatsApp", detail: "Quem clica abre uma conversa no WhatsApp da página." },
  { key: "trafego", title: "Tráfego para o site", detail: "Leva pessoas para um link (site, loja, agenda)." },
  { key: "alcance", title: "Alcance", detail: "Mostra o anúncio para o maior número de pessoas da região." },
];

/** Objetivo do sistema → objetivo da campanha, otimização e destino do conjunto na Meta. */
export const META_OBJECTIVE: Record<CreateObjective, { objective: string; optimization: string; destination: string | null }> = {
  trafego: { objective: "OUTCOME_TRAFFIC", optimization: "LINK_CLICKS", destination: "WEBSITE" },
  alcance: { objective: "OUTCOME_AWARENESS", optimization: "REACH", destination: null },
  whatsapp: { objective: "OUTCOME_ENGAGEMENT", optimization: "CONVERSATIONS", destination: "WHATSAPP" },
};

export const CTAS: [string, string][] = [
  ["LEARN_MORE", "Saiba mais"],
  ["SHOP_NOW", "Comprar agora"],
  ["SIGN_UP", "Cadastre-se"],
  ["CONTACT_US", "Fale conosco"],
  ["GET_QUOTE", "Solicitar orçamento"],
  ["BOOK_TRAVEL", "Reservar"],
];

/** Mínimo diário que a Meta aceita para BRL. */
export const MIN_DAILY_BUDGET_CENTS = 600;

export type Audience = {
  countries: string[];
  cities: { key: string; radiusKm: number }[];
  regions: string[];
  ageMin: number;
  ageMax: number;
  genders: ("homens" | "mulheres")[];
};

/** Público no formato da Meta. Sem local nenhum, vale o Brasil todo. Público Advantage desligado (o gestor escolhe). */
export function metaTargeting(a: Audience): Record<string, unknown> {
  const empty = !a.countries.length && !a.cities.length && !a.regions.length;
  const t: Record<string, unknown> = {
    geo_locations: {
      ...(a.countries.length || empty ? { countries: empty ? ["BR"] : a.countries } : {}),
      ...(a.regions.length ? { regions: a.regions.map((key) => ({ key })) } : {}),
      ...(a.cities.length ? { cities: a.cities.map((c) => ({ key: c.key, radius: c.radiusKm, distance_unit: "kilometer" })) } : {}),
    },
    age_min: a.ageMin,
    age_max: a.ageMax,
    targeting_automation: { advantage_audience: 0 },
  };
  if (a.genders.length === 1) t.genders = [a.genders[0] === "homens" ? 1 : 2];
  return t;
}

/** Botão do anúncio: no WhatsApp é sempre "Enviar mensagem"; nos outros, o escolhido com o link. */
export function callToAction(objective: CreateObjective, cta: string, link: string) {
  return objective === "whatsapp" ? { type: "WHATSAPP_MESSAGE", value: { app_destination: "WHATSAPP" } } : { type: cta, value: { link } };
}
