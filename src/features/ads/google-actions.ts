"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { cleanKeyword, MATCH_LABEL, MATCH_TYPES } from "@/domain/ads/google";
import { fail, ok } from "@/domain/shared/result";
import { defineAction, must } from "@/lib/actions";
import { googleAddKeywords, googleAddNegative, googleKeywordIdeas, googleSetKeywordStatus, type GoogleCtx } from "@/lib/ads/google-manage";
import { GoogleError } from "@/lib/integrations/google";
import { accessToken, getConnection } from "@/lib/integrations/store";
import { RATE_LIMIT_MESSAGE, withinRateLimit } from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

// Palavras-chave do Google Ads pelo sistema (como no HubSystem). Mesma regra dos ajustes de campanha: o banco diz se a
// pessoa pode ajustar a conta (ad_accounts_manageable) e registra cada mudança no histórico do cliente.

const uuid = z.uuid("Conta inválida.");
const numId = z.string().regex(/^\d+$/, "Item inválido.");
const match = z.enum(MATCH_TYPES, "Escolha a correspondência.");

async function context(accountId: string): Promise<{ ctx: GoogleCtx; clientId: string } | string> {
  const supabase = await createClient();
  const { data: can } = await supabase.rpc("ad_accounts_manageable", { p_ids: [accountId] });
  if (!((can ?? []) as string[]).includes(accountId)) return "Você não pode ajustar esta conta (só o tráfego do cliente, com o Google Ads conectado).";
  const { data: acc } = await createAdminClient().from("ad_accounts").select("provider, external_id, login_customer_id, connection_id, client_id").eq("id", accountId).single();
  if (!acc || acc.provider !== "google") return "Esta conta não é do Google Ads.";
  const conn = acc.connection_id ? await getConnection(acc.connection_id) : null;
  if (!conn) return "A conexão do Google Ads não foi encontrada. Reconecte em Configurações › Integrações.";
  return {
    ctx: { token: await accessToken(conn), customerId: acc.external_id.replace(/\D/g, ""), login: acc.login_customer_id?.replace(/\D/g, "") || null },
    clientId: acc.client_id!,
  };
}

const googleFail = (e: unknown) => {
  if (e instanceof GoogleError) return fail("business_rule", e.message);
  console.error("[google-ads]", (e as Error)?.message ?? e);
  return fail("network", "O Google Ads não respondeu agora. Confira no Google Ads antes de tentar de novo.");
};

async function record(accountId: string, clientId: string, category: "pausa" | "ativacao" | "campanha", what: string, why?: string) {
  const supabase = await createClient();
  must(await supabase.rpc("record_ad_change", { p_account: accountId, p_category: category, p_what: what, p_why: why ?? "" }));
  revalidatePath("/anuncios/google");
  revalidatePath(`/clientes/${clientId}/trafego`);
}

export const setKeywordStatus = defineAction(
  { schema: z.object({ accountId: uuid, adGroupId: numId, criterionId: numId, text: z.string().max(120), active: z.boolean() }), permission: "ads.manage" },
  async ({ accountId, adGroupId, criterionId, text, active }) => {
    const c = await context(accountId);
    if (typeof c === "string") return fail("forbidden", c);
    try {
      await googleSetKeywordStatus(c.ctx, adGroupId, criterionId, active ? "ENABLED" : "PAUSED");
    } catch (e) {
      return googleFail(e);
    }
    await record(accountId, c.clientId, active ? "ativacao" : "pausa", `Palavra-chave “${text}” ${active ? "ativada" : "pausada"} no Google Ads pelo sistema.`);
    return ok(null, active ? "Palavra-chave ativada." : "Palavra-chave pausada.");
  },
);

const termSchema = z.object({ accountId: uuid, text: z.string().max(200), matchType: match });

/** Termo pesquisado vira palavra-chave do grupo em que apareceu. */
export const addTermAsKeyword = defineAction({ schema: termSchema.extend({ adGroupId: numId }), permission: "ads.manage" }, async ({ accountId, adGroupId, text, matchType }) => {
  const k = cleanKeyword(text);
  if ("error" in k) return fail("validation", k.error);
  const c = await context(accountId);
  if (typeof c === "string") return fail("forbidden", c);
  try {
    await googleAddKeywords(c.ctx, adGroupId, [{ text: k.text, matchType }]);
  } catch (e) {
    return googleFail(e);
  }
  await record(accountId, c.clientId, "campanha", `Palavra-chave “${k.text}” (${MATCH_LABEL[matchType]}) adicionada no Google Ads pelo sistema.`);
  return ok(null, "Palavra-chave adicionada ao grupo.");
});

/** Termo pesquisado vira negativa na campanha (o anúncio deixa de aparecer para ele). */
export const addTermAsNegative = defineAction({ schema: termSchema.extend({ campaignId: numId }), permission: "ads.manage" }, async ({ accountId, campaignId, text, matchType }) => {
  const k = cleanKeyword(text);
  if ("error" in k) return fail("validation", k.error);
  const c = await context(accountId);
  if (typeof c === "string") return fail("forbidden", c);
  try {
    await googleAddNegative(c.ctx, campaignId, k.text, matchType);
  } catch (e) {
    return googleFail(e);
  }
  await record(accountId, c.clientId, "campanha", `Negativa “${k.text}” (${MATCH_LABEL[matchType]}) incluída na campanha do Google Ads pelo sistema.`);
  return ok(null, "Negativa incluída na campanha.");
});

/** Ideias do Planejador de palavras-chave a partir de palavras e/ou do site. */
export const loadKeywordIdeas = defineAction(
  {
    schema: z.object({
      accountId: uuid,
      keywords: z.array(z.string().trim().min(1).max(80)).max(10, "Use até 10 palavras."),
      url: z.string().trim().max(500).regex(/^(https?:\/\/\S+)?$/, "Informe o site começando com https://").optional(),
    }).refine((v) => v.keywords.length > 0 || Boolean(v.url), { message: "Escreva palavras ou o site.", path: ["keywords"] }),
    permission: "ads.manage",
  },
  async ({ accountId, keywords, url }, { user }) => {
    if (!(await withinRateLimit(`google-ideas:${user.id}`, 30, 600))) return fail("business_rule", RATE_LIMIT_MESSAGE);
    const c = await context(accountId);
    if (typeof c === "string") return fail("forbidden", c);
    try {
      return ok(await googleKeywordIdeas(c.ctx, { keywords, url: url || null }));
    } catch (e) {
      return googleFail(e);
    }
  },
);

/** Ideias escolhidas entram como palavras-chave de um grupo. */
export const addIdeas = defineAction(
  { schema: z.object({ accountId: uuid, adGroupId: numId, matchType: match, texts: z.array(z.string().max(200)).min(1, "Marque pelo menos uma ideia.").max(50, "Até 50 de cada vez.") }), permission: "ads.manage" },
  async ({ accountId, adGroupId, matchType, texts }) => {
    const cleaned = texts.map(cleanKeyword).filter((k): k is { text: string } => "text" in k);
    if (!cleaned.length) return fail("validation", "Nenhuma das ideias marcadas pode virar palavra-chave.");
    const c = await context(accountId);
    if (typeof c === "string") return fail("forbidden", c);
    try {
      await googleAddKeywords(c.ctx, adGroupId, cleaned.map((k) => ({ text: k.text, matchType })));
    } catch (e) {
      return googleFail(e);
    }
    await record(accountId, c.clientId, "campanha", `${cleaned.length} palavra(s)-chave (${MATCH_LABEL[matchType]}) adicionada(s) no Google Ads pelo sistema: ${cleaned.map((k) => k.text).join(", ").slice(0, 300)}.`);
    return ok(null, `${cleaned.length} ${cleaned.length === 1 ? "palavra-chave adicionada" : "palavras-chave adicionadas"} ao grupo.`);
  },
);
