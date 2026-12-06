import "server-only";
import { microsToCents } from "@/domain/ads/google";
import { adsPost, search } from "@/lib/integrations/google";

// Gestão do Google Ads pelo sistema (como no HubSystem): status de campanha, grupo e anúncio, orçamento diário,
// palavras-chave (pausar/ativar, adicionar), negativas na campanha e ideias do Planejador de palavras-chave.

export type GoogleCtx = { token: string; customerId: string; login: string | null };
export type MatchType = "EXACT" | "PHRASE" | "BROAD";

const ID = /^\d+$/;
const check = (...ids: string[]) => {
  for (const id of ids) if (!ID.test(id)) throw new Error("id inválido");
};

async function mutate(c: GoogleCtx, service: string, operations: unknown[]) {
  await adsPost(c.token, `/customers/${c.customerId}/${service}:mutate`, { operations }, c.login);
}

/** level: campanha (id), grupo (id) ou anúncio ("grupo~anúncio"). */
export async function googleSetStatus(c: GoogleCtx, level: "campaign" | "adset" | "ad", externalId: string, status: "ENABLED" | "PAUSED") {
  if (level === "ad") check(...externalId.split("~"));
  else check(externalId);
  const [service, resource] =
    level === "campaign"
      ? ["campaigns", `customers/${c.customerId}/campaigns/${externalId}`]
      : level === "adset"
        ? ["adGroups", `customers/${c.customerId}/adGroups/${externalId}`]
        : ["adGroupAds", `customers/${c.customerId}/adGroupAds/${externalId}`];
  await mutate(c, service, [{ update: { resourceName: resource, status }, updateMask: "status" }]);
}

export async function googleRenameCampaign(c: GoogleCtx, campaignId: string, name: string) {
  check(campaignId);
  await mutate(c, "campaigns", [{ update: { resourceName: `customers/${c.customerId}/campaigns/${campaignId}`, name }, updateMask: "name" }]);
}

/** Orçamento diário da campanha (no Google, o orçamento é um recurso próprio, às vezes compartilhado). */
export async function googleSetCampaignBudget(c: GoogleCtx, campaignId: string, dailyBudgetCents: number) {
  check(campaignId);
  const rows = await search<{ campaign: { campaignBudget?: string } }>(c.token, c.customerId, `SELECT campaign.campaign_budget FROM campaign WHERE campaign.id = ${campaignId}`, c.login);
  const budget = rows[0]?.campaign.campaignBudget;
  if (!budget) throw Object.assign(new Error("sem orçamento"), { userMessage: "Esta campanha não tem orçamento próprio para editar." });
  await mutate(c, "campaignBudgets", [{ update: { resourceName: budget, amountMicros: String(dailyBudgetCents * 10_000) }, updateMask: "amount_micros" }]);
}

export async function googleSetKeywordStatus(c: GoogleCtx, adGroupId: string, criterionId: string, status: "ENABLED" | "PAUSED") {
  check(adGroupId, criterionId);
  await mutate(c, "adGroupCriteria", [{ update: { resourceName: `customers/${c.customerId}/adGroupCriteria/${adGroupId}~${criterionId}`, status }, updateMask: "status" }]);
}

/** Uma ou mais palavras-chave novas no grupo de anúncios (ativas). */
export async function googleAddKeywords(c: GoogleCtx, adGroupId: string, keywords: { text: string; matchType: MatchType }[]) {
  check(adGroupId);
  await mutate(c, "adGroupCriteria", keywords.map((k) => ({ create: { adGroup: `customers/${c.customerId}/adGroups/${adGroupId}`, status: "ENABLED", keyword: k } })));
}

/** Palavra-chave negativa na campanha: o anúncio deixa de aparecer para essa pesquisa. */
export async function googleAddNegative(c: GoogleCtx, campaignId: string, text: string, matchType: MatchType) {
  check(campaignId);
  await mutate(c, "campaignCriteria", [{ create: { campaign: `customers/${c.customerId}/campaigns/${campaignId}`, negative: true, keyword: { text, matchType } } }]);
}

export type KeywordIdea = { text: string; avgMonthlySearches: number | null; competition: string | null; lowBidCents: number | null; highBidCents: number | null };

/** Ideias do Planejador (Brasil, português) a partir de palavras e/ou de um site. */
export async function googleKeywordIdeas(c: GoogleCtx, seed: { keywords: string[]; url: string | null }): Promise<KeywordIdea[]> {
  const body: Record<string, unknown> = {
    language: "languageConstants/1014",
    geoTargetConstants: ["geoTargetConstants/2076"],
    keywordPlanNetwork: "GOOGLE_SEARCH",
    includeAdultKeywords: false,
    pageSize: 200,
  };
  if (seed.keywords.length && seed.url) body.keywordAndUrlSeed = { keywords: seed.keywords, url: seed.url };
  else if (seed.url) body.urlSeed = { url: seed.url };
  else body.keywordSeed = { keywords: seed.keywords };
  type Idea = { text: string; keywordIdeaMetrics?: { avgMonthlySearches?: string; competition?: string; lowTopOfPageBidMicros?: string; highTopOfPageBidMicros?: string } };
  const r = await adsPost<{ results?: Idea[] }>(c.token, `/customers/${c.customerId}:generateKeywordIdeas`, body, c.login);
  return (r.results ?? [])
    .map((i) => ({
      text: i.text,
      avgMonthlySearches: i.keywordIdeaMetrics?.avgMonthlySearches != null ? Number(i.keywordIdeaMetrics.avgMonthlySearches) : null,
      competition: i.keywordIdeaMetrics?.competition ?? null,
      lowBidCents: microsToCents(i.keywordIdeaMetrics?.lowTopOfPageBidMicros),
      highBidCents: microsToCents(i.keywordIdeaMetrics?.highTopOfPageBidMicros),
    }))
    .sort((a, b) => (b.avgMonthlySearches ?? 0) - (a.avgMonthlySearches ?? 0));
}
