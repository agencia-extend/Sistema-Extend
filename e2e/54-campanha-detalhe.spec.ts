import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

/**
 * Detalhe da campanha (como no HubSystem), com as campanhas reais sincronizadas (só leitura): a lista leva ao detalhe
 * com o período, que mostra cabeçalho, números, gráfico, conjuntos e anúncios; voltar mantém o período; id inexistente mostra "não encontrada".
 */
async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel(/^Senha/).fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("**/inicio**", { timeout: 30_000 });
}

test("anúncios: detalhe da campanha", async ({ page }) => {
  test.setTimeout(150_000);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  const adminEmail = process.env.E2E_ADMIN_EMAIL;
  const adminPassword = process.env.E2E_ADMIN_PASSWORD;
  test.skip(!url || !secret || !adminEmail || !adminPassword, "Configure o Supabase e o admin de teste.");
  const admin = createClient(url!, secret!, { auth: { persistSession: false, autoRefreshToken: false } });
  // Campanha com conjuntos e gasto nos últimos 30 dias (dados reais da sincronização).
  const { data: ins } = await admin.from("ad_insights_daily").select("object_external_id, ad_account_id").eq("level", "campaign").gt("spend_cents", 0).order("date", { ascending: false }).limit(50);
  test.skip(!ins?.length, "Sem campanha com gasto recente para conferir.");
  let campaign: { id: string; name: string } | null = null;
  for (const r of ins!) {
    const { data } = await admin.from("ad_campaigns").select("id, name, ad_sets(count)").eq("ad_account_id", r.ad_account_id).eq("external_id", r.object_external_id).maybeSingle();
    if (data && (data.ad_sets as unknown as { count: number }[])[0]?.count > 0) { campaign = { id: data.id, name: data.name }; break; }
  }
  test.skip(!campaign, "Sem campanha com conjuntos para conferir.");

  await login(page, adminEmail!, adminPassword!);
  await page.goto("/anuncios/campanhas?periodo=30d");
  const link = page.getByRole("link", { name: campaign!.name, exact: true }).first();
  await expect(link).toHaveAttribute("href", new RegExp(`/anuncios/campanhas/${campaign!.id}\\?periodo=30d`));
  await link.click();
  await expect(page).toHaveURL(new RegExp(`/anuncios/campanhas/${campaign!.id}`));
  await expect(page.getByRole("heading", { name: campaign!.name, exact: true })).toBeVisible();
  await expect(page.getByText("Plataforma")).toBeVisible();
  await expect(page.getByRole("figure", { name: /Investimento por/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Conjuntos de anúncios|Grupos de anúncios/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: /^Anúncios de / }).first()).toBeVisible();

  await page.getByRole("link", { name: "Campanhas", exact: true }).first().click();
  await expect(page).toHaveURL(/\/anuncios\/campanhas\?periodo=30d/);

  // Campanha que não existe (ou que a pessoa não vê): tela de "não encontrada" (o código HTTP sai antes, com a página em streaming).
  await page.goto("/anuncios/campanhas/00000000-0000-4000-8000-000000000000");
  await expect(page.getByRole("heading", { name: "Página não encontrada" })).toBeVisible();
});
