import "server-only";
import { keywordMetrics, mergeSearchTerms, type GoogleMetrics, type KeywordMetrics } from "@/domain/ads/google";
import { search } from "@/lib/integrations/google";

// RF-ADS-08 (como no HubSystem): palavras-chave e termos de pesquisa consultados na hora, com o período escolhido.
// Não ficam guardados no sistema.

export type KeywordRow = KeywordMetrics & {
  criterionId: string; adGroupId: string; adGroup: string; campaignId: string; campaign: string;
  text: string; matchType: string; status: string; qualityScore: number | null;
};
export type SearchTermRow = KeywordMetrics & {
  term: string; status: string; keyword: string | null; matchType: string | null; campaignId: string; campaign: string; adGroupId: string; adGroup: string;
};

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const between = (from: string, to: string) => {
  if (!DAY.test(from) || !DAY.test(to)) throw new Error("período inválido");
  return `segments.date BETWEEN '${from}' AND '${to}'`;
};

type Ctx = { token: string; customerId: string; login: string | null };

/** Todas as palavras-chave (mesmo sem impressões no período), com os números do período. */
export async function googleKeywords(c: Ctx, from: string, to: string): Promise<KeywordRow[]> {
  type Row = {
    adGroupCriterion: { criterionId: string; status: string; keyword?: { text: string; matchType: string }; qualityInfo?: { qualityScore?: number } };
    adGroup: { id: string; name: string };
    campaign: { id: string; name: string };
    metrics?: GoogleMetrics;
  };
  const base = "ad_group_criterion.criterion_id, ad_group_criterion.status, ad_group_criterion.keyword.text, ad_group_criterion.keyword.match_type, ad_group_criterion.quality_info.quality_score, ad_group.id, ad_group.name, campaign.id, campaign.name";
  const [all, withMetrics] = await Promise.all([
    search<Row>(c.token, c.customerId, `SELECT ${base} FROM ad_group_criterion WHERE ad_group_criterion.type = 'KEYWORD' AND ad_group_criterion.negative = FALSE AND ad_group_criterion.status != 'REMOVED' AND campaign.status != 'REMOVED' AND ad_group.status != 'REMOVED'`, c.login),
    search<Row>(c.token, c.customerId, `SELECT ${base}, metrics.impressions, metrics.clicks, metrics.cost_micros, metrics.conversions FROM keyword_view WHERE ${between(from, to)}`, c.login),
  ]);
  const stats = new Map<string, KeywordMetrics>();
  for (const r of withMetrics) {
    const k = `${r.adGroup.id}~${r.adGroupCriterion.criterionId}`;
    const m = keywordMetrics(r.metrics);
    const prev = stats.get(k);
    stats.set(k, prev ? { impressions: prev.impressions + m.impressions, clicks: prev.clicks + m.clicks, costCents: prev.costCents + m.costCents, conversions: prev.conversions + m.conversions } : m);
  }
  return all
    .map((r) => ({
      criterionId: r.adGroupCriterion.criterionId, adGroupId: r.adGroup.id, adGroup: r.adGroup.name, campaignId: r.campaign.id, campaign: r.campaign.name,
      text: r.adGroupCriterion.keyword?.text ?? "", matchType: r.adGroupCriterion.keyword?.matchType ?? "", status: r.adGroupCriterion.status,
      qualityScore: r.adGroupCriterion.qualityInfo?.qualityScore ?? null,
      ...(stats.get(`${r.adGroup.id}~${r.adGroupCriterion.criterionId}`) ?? { impressions: 0, clicks: 0, costCents: 0, conversions: 0 }),
    }))
    .sort((a, b) => b.costCents - a.costCents || b.impressions - a.impressions || a.text.localeCompare(b.text, "pt-BR"));
}

/** O que as pessoas pesquisaram e acionou os anúncios, somado no período. */
export async function googleSearchTerms(c: Ctx, from: string, to: string): Promise<SearchTermRow[]> {
  type Row = {
    searchTermView: { searchTerm: string; status: string };
    segments?: { keyword?: { info?: { text?: string; matchType?: string } } };
    campaign: { id: string; name: string };
    adGroup: { id: string; name: string };
    metrics?: GoogleMetrics;
  };
  const rows = await search<Row>(
    c.token, c.customerId,
    `SELECT search_term_view.search_term, search_term_view.status, segments.keyword.info.text, segments.keyword.info.match_type, campaign.id, campaign.name, ad_group.id, ad_group.name, metrics.impressions, metrics.clicks, metrics.cost_micros, metrics.conversions FROM search_term_view WHERE ${between(from, to)} ORDER BY metrics.impressions DESC LIMIT 2000`,
    c.login,
  );
  return mergeSearchTerms(rows.map((r) => ({
    term: r.searchTermView.searchTerm, status: r.searchTermView.status, keyword: r.segments?.keyword?.info?.text ?? null, matchType: r.segments?.keyword?.info?.matchType ?? null,
    campaignId: r.campaign.id, campaign: r.campaign.name, adGroupId: r.adGroup.id, adGroup: r.adGroup.name, ...keywordMetrics(r.metrics),
  })));
}
