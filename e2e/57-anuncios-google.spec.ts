import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

/**
 * Aba Palavras-chave (Google), RF-ADS-08. Sem conta do Google Ads ligada (situação atual): a aba explica como conectar.
 * Com a MCC conectada, o teste confere as abas Palavras-chave e Termos de pesquisa consultando o Google na hora.
 */
async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel(/^Senha/).fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("**/inicio**", { timeout: 30_000 });
}

test("anúncios: palavras-chave do Google", async ({ page }) => {
  test.setTimeout(150_000);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  const adminEmail = process.env.E2E_ADMIN_EMAIL;
  const adminPassword = process.env.E2E_ADMIN_PASSWORD;
  test.skip(!url || !secret || !adminEmail || !adminPassword, "Configure o Supabase e o admin de teste.");
  const admin = createClient(url!, secret!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { count } = await admin.from("ad_accounts").select("id", { count: "exact", head: true }).eq("provider", "google").eq("is_enabled", true).not("client_id", "is", null);

  await login(page, adminEmail!, adminPassword!);
  await page.goto("/anuncios");
  await page.getByRole("navigation", { name: "Seções de anúncios" }).getByRole("link", { name: "Palavras-chave (Google)" }).click();
  await expect(page).toHaveURL(/\/anuncios\/google/);

  if (!count) {
    await expect(page.getByRole("heading", { name: "Nenhuma conta do Google Ads ligada" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Abrir Integrações" })).toHaveAttribute("href", "/configuracoes/integracoes");
    return;
  }
  await expect(page.getByRole("table", { name: "Palavras-chave" }).or(page.getByText(/Nenhuma palavra-chave nesta conta/)).or(page.getByRole("alert")).first()).toBeVisible({ timeout: 60_000 });
  await page.getByRole("link", { name: "Termos de pesquisa" }).click();
  await expect(page.getByRole("table", { name: "Termos de pesquisa" }).or(page.getByText(/Nenhum termo de pesquisa/)).or(page.getByRole("alert")).first()).toBeVisible({ timeout: 60_000 });
});
