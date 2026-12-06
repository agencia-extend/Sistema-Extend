"use server";

import { revalidatePath } from "next/cache";
import { defineAction, must } from "@/lib/actions";
import { ok } from "@/domain/shared/result";
import { createClient } from "@/lib/supabase/server";
import { adAccessSchema } from "./access-schemas";

/** RF-PER-06: o gerente de tráfego define as contas liberadas para um gestor; o banco confere quem pode e avisa a pessoa. */
export const setAdAccess = defineAction({ schema: adAccessSchema, permission: "ads.access.manage" }, async ({ profileId, accountIds }) => {
  const supabase = await createClient();
  const changes = must(await supabase.rpc("set_ad_account_access", { p_profile: profileId, p_accounts: [...new Set(accountIds)] })) as number;
  revalidatePath("/configuracoes/acesso-contas");
  revalidatePath("/anuncios", "layout");
  return ok(null, changes ? "Acesso às contas salvo. A pessoa foi avisada." : "Nada mudou nas contas desta pessoa.");
});
