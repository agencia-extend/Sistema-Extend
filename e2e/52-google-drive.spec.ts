import { randomBytes } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

/**
 * RF-ARQ-01/02 (Google Drive da agência), o que dá para conferir sem o Gmail conectado:
 * - Integrações mostra a seção do Drive e o botão leva ao Google pedindo só drive.file;
 * - sem conexão ativa, o card e a aba Arquivos não mostram nada do Drive;
 * - conexão expirada aparece com o erro e "Reconectar".
 * O envio real é conferido com o Gmail da agência conectado (docs/06).
 */
async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel(/^Senha/).fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("**/inicio**", { timeout: 30_000 });
}

test("Google Drive: conectar, sem conexão e conexão expirada", async ({ page }) => {
  test.setTimeout(150_000);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  const adminEmail = process.env.E2E_ADMIN_EMAIL;
  const adminPassword = process.env.E2E_ADMIN_PASSWORD;
  test.skip(!url || !secret || !adminEmail || !adminPassword, "Configure o Supabase e o admin de teste.");
  const admin = createClient(url!, secret!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { count: real } = await admin.from("integration_connections").select("id", { count: "exact", head: true }).eq("purpose", "drive");
  test.skip(Boolean(real), "Já existe uma conexão real do Drive: este teste não mexe nela.");
  const tag = randomBytes(3).toString("hex");
  let clientId: string | undefined;
  let connId: string | undefined;

  try {
    const { data: org } = await admin.from("organizations").select("id").order("created_at").limit(1).single();
    const { data: client } = await admin.from("clients").insert({ organization_id: org!.id, name: `Cliente Drive E2E ${tag}`, status: "ativo" }).select("id").single();
    clientId = client!.id;
    const { data: task } = await admin.from("tasks").insert({ organization_id: org!.id, client_id: clientId, type: "video", title: `Vídeo Drive E2E ${tag}`, status: "pendente" }).select("id").single();

    await login(page, adminEmail!, adminPassword!);

    // Sem conexão: seção com o botão do Google; o botão pede drive.file.
    await page.goto("/configuracoes/integracoes");
    const section = page.getByRole("region", { name: "Google Drive da agência" });
    await expect(section).toBeVisible();
    const href = await section.getByRole("link", { name: /Google/ }).getAttribute("href");
    expect(href).toBe("/api/integracoes/google/conectar?para=drive");
    const res = await page.request.get(href!, { maxRedirects: 0 });
    expect(res.status()).toBe(307);
    const google = new URL(res.headers()["location"]);
    expect(google.hostname).toBe("accounts.google.com");
    expect(google.searchParams.get("scope")).toBe("openid email https://www.googleapis.com/auth/drive.file");

    // Sem conexão: nada do Drive no card nem na aba Arquivos.
    await page.goto(`/tarefas/${task!.id}`);
    await expect(page.getByRole("heading", { name: "Anexos" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Enviar para o Drive" })).toHaveCount(0);
    await page.goto(`/clientes/${clientId}/arquivos`);
    await expect(page.getByRole("heading", { name: "Google Drive da agência" })).toHaveCount(0);

    // Conexão expirada: aviso com o erro e "Reconectar"; o card continua sem o botão.
    const { data: conn, error } = await admin.from("integration_connections").insert({
      organization_id: org!.id, provider: "google", purpose: "drive", owner_kind: "agency", account_name: "drive.e2e@gmail.com",
      token_enc: "teste", status: "expired", last_error: "A conexão com o Google Drive expirou. Reconecte em Configurações › Integrações.",
    }).select("id").single();
    expect(error).toBeNull();
    connId = conn!.id;
    await page.goto("/configuracoes/integracoes");
    await expect(section.getByRole("alert")).toContainText("A conexão com o Google Drive expirou");
    await expect(section.getByRole("link", { name: "Reconectar" })).toHaveAttribute("href", "/api/integracoes/google/conectar?para=drive");
    await expect(section.getByRole("button", { name: "Criar pastas dos clientes ativos" })).toHaveCount(0);
    await page.goto(`/tarefas/${task!.id}`);
    await expect(page.getByRole("button", { name: "Enviar para o Drive" })).toHaveCount(0);
  } finally {
    if (connId) expect((await admin.from("integration_connections").delete().eq("id", connId)).error).toBeNull();
    if (clientId) {
      expect((await admin.from("tasks").delete().eq("client_id", clientId)).error).toBeNull();
      expect((await admin.from("clients").delete().eq("id", clientId)).error).toBeNull();
    }
  }
});
