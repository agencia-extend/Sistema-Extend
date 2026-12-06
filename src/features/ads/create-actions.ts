"use server";

import { revalidatePath } from "next/cache";
import { defineAction, must } from "@/lib/actions";
import { fail, ok } from "@/domain/shared/result";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { accessToken, getConnection } from "@/lib/integrations/store";
import { MetaError } from "@/lib/integrations/meta";
import { MetaManageError } from "@/lib/ads/meta-manage";
import { metaCreateCampaign, metaSearchLocations } from "@/lib/ads/meta-create";
import { syncAdAccounts } from "@/lib/ads/sync";
import { RATE_LIMIT_MESSAGE, withinRateLimit } from "@/lib/rate-limit";
import { locationQuerySchema, newCampaignSchema } from "./create-schemas";

// Criar campanha na Meta pelo sistema (como no HubSystem). Quem pode: o tráfego do cliente da conta, com a conexão
// da Meta autorizada para gerenciar anúncios (mesma regra de pausar e mudar orçamento: ad_accounts_manageable).

async function tokenOf(accountId: string): Promise<string | null> {
  const { data } = await createAdminClient().from("ad_accounts").select("connection_id").eq("id", accountId).single();
  const conn = data?.connection_id ? await getConnection(data.connection_id) : null;
  return conn ? accessToken(conn).catch(() => null) : null;
}

const message = (e: unknown) =>
  e instanceof MetaManageError || e instanceof MetaError ? e.message : "A Meta não respondeu agora. Tente de novo em alguns minutos.";

/** Cidades e estados para o público, pela busca da Meta (com a conexão da agência). */
export const searchLocations = defineAction({ schema: locationQuerySchema, permission: "ads.manage" }, async ({ q }, { user }) => {
  if (!(await withinRateLimit(`ads-geo:${user.id}`, 120, 600))) return fail("business_rule", RATE_LIMIT_MESSAGE);
  const supabase = await createClient();
  const { data: acc } = await supabase.from("ad_accounts").select("id").eq("provider", "meta").eq("is_enabled", true).limit(1).maybeSingle();
  const token = acc ? await tokenOf(acc.id) : null;
  if (!token) return fail("business_rule", "A conexão com a Meta não está ativa. Reconecte em Configurações › Integrações.");
  try {
    return ok(await metaSearchLocations(token, q));
  } catch (e) {
    return fail("network", message(e));
  }
});

export const createCampaign = defineAction({ schema: newCampaignSchema, permission: "ads.manage" }, async (input, { user }) => {
  if (!(await withinRateLimit(`ads-create:${user.id}`, 20, 3600))) return fail("business_rule", RATE_LIMIT_MESSAGE);
  const supabase = await createClient();
  const { data: manageable } = await supabase.rpc("ad_accounts_manageable", { p_ids: [input.accountId] });
  if (!((manageable ?? []) as string[]).includes(input.accountId)) {
    return fail("forbidden", "Você não pode criar campanhas nesta conta (só o tráfego do cliente, com a conexão da Meta autorizada para gerenciar anúncios).");
  }
  const { data: account } = await supabase.from("ad_accounts").select("id, external_id, name").eq("id", input.accountId).single();
  const token = await tokenOf(input.accountId);
  if (!account || !token) return fail("business_rule", "A conexão com a Meta expirou. Reconecte em Configurações › Integrações.");
  let created: { campaignId: string | null; validated: boolean };
  try {
    created = await metaCreateCampaign(token, { ...input, accountExternalId: account.external_id }, input.validateOnly);
  } catch (e) {
    return fail("network", message(e));
  }
  if (created.validated) return ok({ campaignId: null }, "A Meta conferiu a campanha: está tudo certo para criar.");
  // Registro no histórico do cliente (o banco confere de novo quem pode) e números na hora.
  must(await supabase.rpc("record_ad_change", {
    p_account: account.id, p_category: "campanha",
    p_what: `Campanha criada pelo sistema: ${input.name} (${input.active ? "ativa" : "pausada"}, ${(input.dailyBudgetCents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })} por dia)`,
    p_why: "",
  }));
  await syncAdAccounts({ trigger: "manual", accountIds: [account.id], budgetMs: 40_000 }).catch(() => null);
  revalidatePath("/anuncios", "layout");
  const { data: row } = await supabase.from("ad_campaigns").select("id").eq("ad_account_id", account.id).eq("external_id", created.campaignId!).maybeSingle();
  return ok({ campaignId: row?.id ?? null }, input.active ? "Campanha publicada. A Meta revisa o anúncio antes de veicular." : "Campanha criada pausada. Ative quando quiser.");
});
