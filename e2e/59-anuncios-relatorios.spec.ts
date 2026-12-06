import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

/**
 * Anúncios › Relatórios (como no HubSystem, decisão de 06/12: relatório no grupo de cada cliente). Com os dados reais:
 * lista os clientes com conta, mostra quem tem grupo, liga um grupo livre a um cliente e desfaz (volta como estava).
 * Não envia nada ao WhatsApp.
 */
async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel(/^Senha/).fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("**/inicio**", { timeout: 30_000 });
}

test("anúncios: grupo do WhatsApp de cada cliente", async ({ page }) => {
  test.setTimeout(150_000);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  const adminEmail = process.env.E2E_ADMIN_EMAIL;
  const adminPassword = process.env.E2E_ADMIN_PASSWORD;
  test.skip(!url || !secret || !adminEmail || !adminPassword, "Configure o Supabase e o admin de teste.");
  const admin = createClient(url!, secret!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: acc } = await admin.from("ad_accounts").select("client_id, clients(name)").eq("is_enabled", true).not("client_id", "is", null).limit(1).single();
  const client = { id: acc!.client_id!, name: (Array.isArray(acc!.clients) ? acc!.clients[0] : acc!.clients as { name: string })!.name };
  const { data: free } = await admin.from("whatsapp_groups").select("id, name, client_id").is("client_id", null).order("name").limit(1).maybeSingle();
  const { data: before } = await admin.from("whatsapp_groups").select("id").eq("client_id", client.id);

  try {
    await login(page, adminEmail!, adminPassword!);
    await page.goto("/anuncios");
    await page.getByRole("navigation", { name: "Seções de anúncios" }).getByRole("link", { name: "Relatórios", exact: true }).click();
    await expect(page).toHaveURL(/\/anuncios\/relatorios/);
    await expect(page.getByRole("heading", { name: "Grupo de cada cliente" })).toBeVisible();
    const row = page.getByRole("listitem").filter({ has: page.getByRole("link", { name: client.name, exact: true }) }).first();
    await expect(row).toBeVisible();
    await expect(page.getByRole("heading", { name: "Alertas internos" })).toBeVisible();

    test.skip(!free || Boolean(before?.length), "Sem grupo livre (ou o cliente já tem grupo): não mexe na configuração real.");
    await row.getByRole("combobox", { name: `Grupo do WhatsApp de ${client.name}` }).click();
    await page.getByRole("option", { name: free!.name, exact: true }).click();
    await expect(page.getByText("Grupo salvo.").first()).toBeVisible();
    await expect(row).not.toContainText("Sem grupo: o relatório não é enviado.");
    await row.getByRole("combobox", { name: `Grupo do WhatsApp de ${client.name}` }).click();
    await page.getByRole("option", { name: "Sem grupo (não envia)" }).click();
    await expect(row).toContainText("Sem grupo: o relatório não é enviado.");
  } finally {
    // Volta como estava: o grupo livre continua sem cliente.
    if (free && !before?.length) await admin.from("whatsapp_groups").update({ client_id: null }).eq("id", free.id);
  }
});
