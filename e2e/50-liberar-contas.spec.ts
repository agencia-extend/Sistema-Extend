import { randomBytes } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

/**
 * RF-PER-06: o gerente (admin no teste) libera uma conta de anúncio para um gestor de tráfego temporário; o gestor
 * passa a ver a conta no módulo Anúncios e recebe o aviso; retirar a conta tira o acesso. O gestor não abre a tela.
 */
async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel(/^Senha/).fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("**/inicio**", { timeout: 30_000 });
}

test("liberar contas: gerente libera, gestor vê e é avisado, retirar tira o acesso", async ({ browser }) => {
  test.setTimeout(180_000);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  const adminEmail = process.env.E2E_ADMIN_EMAIL;
  const adminPassword = process.env.E2E_ADMIN_PASSWORD;
  test.skip(!url || !secret || !adminEmail || !adminPassword, "Configure o Supabase e o admin de teste.");
  const admin = createClient(url!, secret!, { auth: { persistSession: false, autoRefreshToken: false } });
  const email = `gestor.liberacao.${randomBytes(6).toString("hex")}@extend.test`;
  const password = `Liberacao${randomBytes(12).toString("hex")}9`;
  const name = `Gestor Liberação ${randomBytes(2).toString("hex")}`;
  let userId: string | undefined;

  const adminCtx = await browser.newContext();
  const gestorCtx = await browser.newContext();
  try {
    const { data: role } = await admin.from("roles").select("id").eq("key", "gestor_trafego").single();
    const { data: account } = await admin.from("ad_accounts").select("id, name").not("client_id", "is", null).eq("is_enabled", true).order("name").limit(1).single();
    expect(role && account, "papel de gestor e uma conta ligada a cliente").toBeTruthy();
    const { data: created, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { role_id: role!.id, full_name: name } });
    expect(error).toBeNull();
    userId = created.user!.id;

    // Sem liberação: o gestor não vê a conta e não abre a tela de liberação.
    const gestor = await gestorCtx.newPage();
    await login(gestor, email, password);
    await gestor.goto("/configuracoes/acesso-contas").catch(() => undefined);
    await expect(gestor).toHaveURL(/\/sem-acesso/);

    // Gerente libera a conta.
    const page = await adminCtx.newPage();
    await login(page, adminEmail!, adminPassword!);
    await page.goto("/configuracoes/acesso-contas");
    await expect(page.getByRole("heading", { name: "Acesso às contas" })).toBeVisible();
    const row = page.getByRole("listitem").filter({ hasText: name });
    await expect(row).toContainText("Nenhuma conta liberada além dos clientes da equipe.");
    await row.getByRole("button", { name: "Liberar contas" }).click();
    const dialog = page.getByRole("dialog", { name: `Contas liberadas para ${name}` });
    await dialog.getByRole("searchbox", { name: "Buscar conta ou cliente" }).fill(account!.name);
    await dialog.getByRole("checkbox", { name: new RegExp(account!.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) }).first().check();
    await expect(dialog.getByText("1 conta marcada")).toBeVisible();
    await dialog.getByRole("button", { name: "Salvar acesso" }).click();
    await expect(page.getByText("Acesso às contas salvo. A pessoa foi avisada.")).toBeVisible();
    await expect(row).toContainText(`Conta liberada: ${account!.name}`);

    // Gestor: vê a conta pela regra do banco e recebeu o aviso.
    const { data: notes } = await admin.from("notifications").select("title, body").eq("user_id", userId).eq("kind", "ads_access");
    expect(notes?.some((n) => n.title === "Contas de anúncio liberadas para você" && n.body?.includes(account!.name))).toBe(true);
    await gestor.goto("/anuncios");
    await expect(gestor.getByText(account!.name).first()).toBeVisible({ timeout: 30_000 });

    // Gerente retira: o gestor deixa de ver.
    await row.getByRole("button", { name: "Liberar contas" }).click();
    await dialog.getByRole("searchbox", { name: "Buscar conta ou cliente" }).fill(account!.name);
    await dialog.getByRole("checkbox", { name: new RegExp(account!.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) }).first().uncheck();
    await dialog.getByRole("button", { name: "Salvar acesso" }).click();
    await expect(row).toContainText("Nenhuma conta liberada além dos clientes da equipe.");
    await gestor.goto("/anuncios");
    await expect(gestor.getByText(account!.name)).toHaveCount(0);
  } finally {
    await adminCtx.close();
    await gestorCtx.close();
    // Remove só a conta criada aqui (a liberação e os avisos saem junto).
    if (userId) {
      const { error } = await admin.auth.admin.deleteUser(userId);
      expect(error, "Remover o gestor temporário").toBeNull();
    }
  }
});
