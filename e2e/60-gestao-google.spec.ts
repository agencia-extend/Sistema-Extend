import { createCipheriv, randomBytes } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

/**
 * Gestão do Google Ads pelo sistema (como no HubSystem), sem mexer em nenhuma conta real: uma conexão de teste do
 * Google com token inválido. As telas mostram as ações para quem cuida do tráfego e levam o pedido até o Google, que
 * recusa de verdade; a tela explica em português e nada muda no banco nem no histórico. (A alteração aceita depende da
 * MCC da Extend conectada; regras em 63_gestao_google.test.sql.)
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const secret = process.env.SUPABASE_SECRET_KEY!;
const encKey = process.env.TOKEN_ENCRYPTION_KEY ?? "";
const configured = Boolean(url && secret && encKey && process.env.E2E_ADMIN_EMAIL);

function encrypt(plain: string) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", Buffer.from(encKey.trim(), "base64"), iv);
  const data = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return [iv.toString("base64"), c.getAuthTag().toString("base64"), data.toString("base64")].join(".");
}

async function login(page: Page) {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(process.env.E2E_ADMIN_EMAIL!);
  await page.getByLabel(/^Senha/).fill(process.env.E2E_ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("**/inicio**", { timeout: 30_000 });
}

test("google ads: ações levam o pedido ao Google e mostram a recusa em português", async ({ page }) => {
  test.setTimeout(180_000);
  test.skip(!configured, "Defina as variáveis do Supabase, TOKEN_ENCRYPTION_KEY e o admin de teste.");
  const admin = createClient(url, secret, { auth: { persistSession: false } });
  const { count: real } = await admin.from("integration_connections").select("id", { count: "exact", head: true }).eq("provider", "google").eq("purpose", "ads").eq("owner_kind", "agency");
  test.skip(Boolean(real), "Já existe a conexão real do Google Ads: este teste não mexe nela.");
  const stamp = randomBytes(3).toString("hex");
  let clientId: string | undefined;
  let connId: string | undefined;

  try {
    const { data: org } = await admin.from("organizations").select("id").order("created_at").limit(1).single();
    const { data: client } = await admin.from("clients").insert({ organization_id: org!.id, name: `Cliente Google E2E ${stamp}`, status: "ativo" }).select("id").single();
    clientId = client!.id;
    const { data: conn, error: ce } = await admin.from("integration_connections").insert({
      organization_id: org!.id, provider: "google", purpose: "ads", owner_kind: "agency", account_name: `mcc-teste-${stamp}`,
      scopes: ["openid", "email", "https://www.googleapis.com/auth/adwords"], token_enc: encrypt(`token-invalido-${stamp}`),
      refresh_token_enc: encrypt(`refresh-invalido-${stamp}`), expires_at: new Date(Date.now() + 3_600_000).toISOString(),
    }).select("id").single();
    expect(ce).toBeNull();
    connId = conn!.id;
    const { data: acc, error: ae } = await admin.from("ad_accounts").insert({
      organization_id: org!.id, provider: "google", external_id: "1234567890", name: `Google E2E ${stamp}`, client_id: clientId, is_enabled: true, connection_id: connId,
      synced_at: new Date().toISOString(),
    }).select("id").single();
    expect(ae).toBeNull();
    const { data: camp } = await admin.from("ad_campaigns").insert({ ad_account_id: acc!.id, external_id: "987654321", name: `Pesquisa E2E ${stamp}`, objective: "GOOGLE_SEARCH", effective_status: "ACTIVE", status: "ACTIVE", daily_budget_cents: 3000 }).select("id").single();

    await login(page);

    // Aba Palavras-chave: a consulta vai ao Google, que recusa o token; a tela explica.
    await page.goto(`/anuncios/google?conta=${acc!.id}`);
    await expect(page.getByRole("alert").filter({ hasText: /Google/ })).toBeVisible({ timeout: 60_000 });
    // Sugestões: busca no Planejador também é recusada com mensagem clara.
    await page.getByRole("link", { name: "Sugestões" }).click();
    await page.getByLabel(/^Palavras de partida/).fill("clareamento dental");
    await page.getByRole("button", { name: "Buscar ideias" }).click();
    await expect(page.getByRole("alert").filter({ hasText: /Google|conexão/ })).toBeVisible({ timeout: 60_000 });

    // Detalhe da campanha do Google: "Ajustar" aparece para quem cuida do tráfego; pausar chega ao Google e é recusado.
    await page.goto(`/anuncios/campanhas/${camp!.id}`);
    await expect(page.getByText("Google Ads", { exact: true })).toBeVisible();
    await expect(page.getByText("Pesquisa", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: /Ajustar/ }).first().click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    const pause = dialog.getByRole("button", { name: /Pausar/ }).first();
    await pause.click();
    const confirm = page.getByRole("button", { name: /Pausar campanha|Confirmar|Pausar$/ }).last();
    if (await confirm.isVisible().catch(() => false)) await confirm.click();
    await expect(page.getByText(/Google/).filter({ hasText: /conexão|recusou|expirou|acesso/ }).first()).toBeVisible({ timeout: 60_000 });
    const { data: after } = await admin.from("ad_campaigns").select("effective_status").eq("id", camp!.id).single();
    expect(after!.effective_status).toBe("ACTIVE");
    const { count: logs } = await admin.from("change_logs").select("id", { count: "exact", head: true }).eq("ad_account_id", acc!.id);
    expect(logs).toBe(0);
  } finally {
    // Ordem: conta (leva as campanhas junto), conexão e cliente. Cada exclusão precisa dar certo (banco único).
    if (connId) expect((await admin.from("ad_accounts").delete().eq("connection_id", connId)).error).toBeNull();
    if (clientId) expect((await admin.from("ad_accounts").delete().eq("client_id", clientId)).error).toBeNull();
    if (connId) expect((await admin.from("integration_connections").delete().eq("id", connId)).error).toBeNull();
    if (clientId) expect((await admin.from("clients").delete().eq("id", clientId)).error).toBeNull();
  }
});
