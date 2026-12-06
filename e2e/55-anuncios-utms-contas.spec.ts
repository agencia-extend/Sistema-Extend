import { randomBytes } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

/**
 * Abas UTMs e Contas do módulo Anúncios (como no HubSystem), com os dados reais:
 * - UTMs: gerar link escolhendo o cliente (com sugestão das campanhas sincronizadas), ver na lista e apagar;
 * - Contas: conexões da agência, contas com cliente e sincronizar uma conta agora.
 */
async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel(/^Senha/).fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("**/inicio**", { timeout: 30_000 });
}

test("anúncios: abas UTMs e Contas", async ({ page }) => {
  test.setTimeout(240_000);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  const adminEmail = process.env.E2E_ADMIN_EMAIL;
  const adminPassword = process.env.E2E_ADMIN_PASSWORD;
  test.skip(!url || !secret || !adminEmail || !adminPassword, "Configure o Supabase e o admin de teste.");
  const admin = createClient(url!, secret!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: acc } = await admin.from("ad_accounts").select("id, name, client_id, clients(name)").eq("is_enabled", true).not("client_id", "is", null).order("name").limit(1).single();
  test.skip(!acc, "Sem conta de anúncio ligada para conferir.");
  const clientName = (Array.isArray(acc!.clients) ? acc!.clients[0] : acc!.clients as { name: string } | null)!.name;
  const label = `UTM E2E ${randomBytes(3).toString("hex")}`;

  try {
    await login(page, adminEmail!, adminPassword!);

    // UTMs
    await page.goto("/anuncios/utms");
    await page.getByRole("button", { name: "Gerar link" }).click();
    const dialog = page.getByRole("dialog", { name: "Gerar link com UTM" });
    await dialog.getByRole("button", { name: "Gerar link" }).click();
    await expect(dialog.getByText("Escolha o cliente.")).toBeVisible();
    await dialog.getByRole("combobox", { name: "Cliente" }).click();
    await page.getByRole("option", { name: clientName, exact: true }).click();
    await dialog.getByLabel(/^Nome do link/).fill(label);
    await dialog.getByLabel(/^Endereço de destino/).fill("https://agenciaextend.com.br/contato");
    await expect(dialog.getByLabel(/^Campanha \(utm_campaign\)/)).toHaveAttribute("list", "utm-campanhas");
    await dialog.getByRole("button", { name: "Gerar link" }).click();
    await expect(page.getByText("Link gerado.")).toBeVisible();
    const item = page.getByRole("listitem").filter({ hasText: label });
    await expect(item).toContainText(clientName);
    await expect(item).toContainText("agenciaextend.com.br/contato?utm_source=");
    await item.getByRole("button", { name: `Apagar o link: ${label}` }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Apagar" }).click();
    await expect(page.getByText("Link apagado.")).toBeVisible();
    await expect(page.getByRole("listitem").filter({ hasText: label })).toHaveCount(0);

    // Contas
    await page.goto("/anuncios/contas");
    await expect(page.getByRole("heading", { name: "Conexões da agência" })).toBeVisible();
    await expect(page.getByText("Meta Ads").first()).toBeVisible();
    const row = page.getByRole("listitem").filter({ hasText: acc!.name }).first();
    await expect(row).toContainText(clientName);
    await row.getByRole("button", { name: `Sincronizar agora a conta ${acc!.name}` }).click();
    await expect(page.getByText(/conta sincronizada|na próxima rodada/)).toBeVisible({ timeout: 90_000 });
  } finally {
    await admin.from("utm_links").delete().eq("label", label);
  }
});
