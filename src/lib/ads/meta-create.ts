import "server-only";
import { META_OBJECTIVE, callToAction, metaTargeting, type Audience, type CreateObjective } from "@/domain/ads/create";
import { get, graph, tk } from "@/lib/integrations/meta";
import { metaPost } from "./meta-manage";

// Criação de campanha completa na Meta (como no HubSystem): imagem → campanha → conjunto → criativo → anúncio.

export type NewMetaCampaign = Audience & {
  accountExternalId: string; // act_...
  objective: CreateObjective;
  name: string;
  dailyBudgetCents: number;
  active: boolean;
  pageId: string;
  imageBase64: string | null;
  message: string;
  headline: string;
  link: string | null;
  cta: string;
};

/** Cidades e estados do Brasil para o público (busca da própria Meta). */
export async function metaSearchLocations(token: string, q: string) {
  const url = graph(`/search?${new URLSearchParams({ type: "adgeolocation", q, location_types: JSON.stringify(["city", "region"]), country_code: "BR", limit: "10", locale: "pt_BR" })}&${tk(token)}`);
  const r = await get<{ data: { key: string; name: string; type: string; region?: string }[] }>(url);
  return r.data
    .filter((l) => (l.type === "city" || l.type === "region") && /^\d+$/.test(l.key))
    .map((l) => ({ key: l.key, type: l.type as "city" | "region", label: l.type === "city" && l.region ? `${l.name}, ${l.region}` : l.name }));
}

/**
 * Cria tudo; validateOnly confere a campanha com a Meta sem criar nada.
 * Se uma etapa falhar depois da campanha criada, a campanha é apagada (não fica lixo na conta do cliente).
 */
export async function metaCreateCampaign(token: string, c: NewMetaCampaign, validateOnly = false): Promise<{ campaignId: string | null; validated: boolean }> {
  const o = META_OBJECTIVE[c.objective];
  const status = c.active ? "ACTIVE" : "PAUSED";

  const campaignParams = {
    name: c.name,
    objective: o.objective,
    status,
    special_ad_categories: "[]",
    daily_budget: String(c.dailyBudgetCents),
    bid_strategy: "LOWEST_COST_WITHOUT_CAP",
  };
  if (validateOnly) {
    await metaPost(`/${c.accountExternalId}/campaigns`, token, { ...campaignParams, execution_options: JSON.stringify(["validate_only"]) });
    return { campaignId: null, validated: true };
  }

  let imageHash: string | null = null;
  if (c.imageBase64) {
    const up = await metaPost<{ images: Record<string, { hash: string }> }>(`/${c.accountExternalId}/adimages`, token, { bytes: c.imageBase64 });
    imageHash = Object.values(up.images ?? {})[0]?.hash ?? null;
  }
  const campaign = await metaPost<{ id: string }>(`/${c.accountExternalId}/campaigns`, token, campaignParams);
  try {
    const adset = await metaPost<{ id: string }>(`/${c.accountExternalId}/adsets`, token, {
      name: `${c.name} · Público`,
      campaign_id: campaign.id,
      status,
      billing_event: "IMPRESSIONS",
      optimization_goal: o.optimization,
      ...(o.destination ? { destination_type: o.destination } : {}),
      ...(c.objective === "whatsapp" ? { promoted_object: JSON.stringify({ page_id: c.pageId }) } : {}),
      targeting: JSON.stringify(metaTargeting(c)),
    });
    const link = c.objective === "whatsapp" ? "https://api.whatsapp.com/send" : (c.link ?? "");
    const creative = await metaPost<{ id: string }>(`/${c.accountExternalId}/adcreatives`, token, {
      name: `${c.name} · Criativo`,
      object_story_spec: JSON.stringify({
        page_id: c.pageId,
        link_data: { link, message: c.message, name: c.headline, ...(imageHash ? { image_hash: imageHash } : {}), call_to_action: callToAction(c.objective, c.cta, link) },
      }),
    });
    await metaPost(`/${c.accountExternalId}/ads`, token, { name: `${c.name} · Anúncio`, adset_id: adset.id, creative: JSON.stringify({ creative_id: creative.id }), status });
    return { campaignId: campaign.id, validated: false };
  } catch (e) {
    await metaPost(`/${campaign.id}`, token, { status: "DELETED" }).catch(() => null);
    throw e;
  }
}
