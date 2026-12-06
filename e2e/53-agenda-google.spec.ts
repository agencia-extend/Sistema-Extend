import { randomBytes } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

/**
 * Agenda com o Google (como no HubSystem): sem conexão, convite para conectar; com a agenda conectada, os eventos
 * do Google aparecem na Agenda (dia todo e com horário, abrindo no Google); conexão parada mostra o erro e "Reconectar".
 * A conexão de teste vem com a sincronização recente, então a página não chama o Google (a leitura real é conferida
 * com uma conta conectada, docs/06).
 */
async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel(/^Senha/).fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("**/inicio**", { timeout: 30_000 });
}

test("agenda: eventos do Google aparecem para a própria pessoa", async ({ page }) => {
  test.setTimeout(150_000);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  const adminEmail = process.env.E2E_ADMIN_EMAIL;
  const adminPassword = process.env.E2E_ADMIN_PASSWORD;
  test.skip(!url || !secret || !adminEmail || !adminPassword, "Configure o Supabase e o admin de teste.");
  const admin = createClient(url!, secret!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: me } = await admin.from("profiles").select("id, organization_id").eq("email", adminEmail!).single();
  const { count: real } = await admin.from("integration_connections").select("id", { count: "exact", head: true }).eq("purpose", "calendar").eq("profile_id", me!.id);
  test.skip(Boolean(real), "O admin de teste já tem o Google Agenda conectado: este teste não mexe na conexão real.");
  const tag = randomBytes(3).toString("hex");
  let connId: string | undefined;

  try {
    await login(page, adminEmail!, adminPassword!);
    await page.goto("/agenda");
    await expect(page.getByRole("link", { name: "Conecte em Meu perfil › Conexões" })).toBeVisible();

    const { data: conn, error } = await admin.from("integration_connections").insert({
      organization_id: me!.organization_id, provider: "google", purpose: "calendar", owner_kind: "user", profile_id: me!.id, account_name: "Google Agenda de teste",
      token_enc: "teste", refresh_token_enc: "teste", scopes: ["https://www.googleapis.com/auth/calendar.events"], last_synced_at: new Date().toISOString(),
    }).select("id").single();
    expect(error).toBeNull();
    connId = conn!.id;
    const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
    const { error: ie } = await admin.from("google_calendar_items").insert([
      { organization_id: me!.organization_id, profile_id: me!.id, connection_id: connId, google_event_id: `e2e${tag}a`, title: `Consulta Google ${tag}`,
        starts_at: `${today}T14:00:00-03:00`, ends_at: `${today}T15:00:00-03:00`, html_link: "https://www.google.com/calendar/event?eid=teste", meet_url: "https://meet.google.com/aaa-bbbb-ccc", all_day: false },
      { organization_id: me!.organization_id, profile_id: me!.id, connection_id: connId, google_event_id: `e2e${tag}b`, title: `Feriado Google ${tag}`,
        starts_at: `${today}T00:00:00-03:00`, ends_at: new Date(new Date(`${today}T00:00:00-03:00`).getTime() + 86_400_000).toISOString(), all_day: true },
    ]);
    expect(ie, JSON.stringify(ie)).toBeNull();

    await page.goto(`/agenda?visao=dia&data=${today}`);
    const timed = page.getByRole("link", { name: `Consulta Google ${tag} (abre no Google Agenda)` });
    await expect(timed).toBeVisible();
    await expect(timed).toHaveAttribute("href", "https://www.google.com/calendar/event?eid=teste");
    await expect(timed).toHaveAttribute("target", "_blank");
    await expect(timed).toContainText("14:00–15:00");
    await expect(timed).toContainText("Google Meet");
    await expect(page.getByText(`Feriado Google ${tag}`)).toBeVisible();
    await expect(page.getByText("Dia todo").first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Conecte em Meu perfil › Conexões" })).toHaveCount(0);

    await admin.from("integration_connections").update({ status: "error", last_error: "Reconecte o Google Agenda em Meu perfil › Conexões para ver e enviar os eventos da sua agenda." }).eq("id", connId);
    await page.reload();
    await expect(page.getByRole("alert").filter({ hasText: "Reconecte o Google Agenda" })).toBeVisible();
    await expect(page.getByRole("alert").getByRole("link", { name: "Reconectar" })).toHaveAttribute("href", "/configuracoes/perfil");
  } finally {
    if (connId) expect((await admin.from("integration_connections").delete().eq("id", connId)).error).toBeNull();
  }
});
