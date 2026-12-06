import { randomBytes } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

/**
 * Card do conteúdo com a seção Publicação (como no HubSystem): sem programação, explica; "Programar publicação" abre a
 * programação já com a legenda do conteúdo; uma programação da demanda aparece na seção. Não publica nada: a programação
 * de teste fica cancelada e é apagada no fim junto com o conteúdo temporário.
 */
async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel(/^Senha/).fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("**/inicio**", { timeout: 30_000 });
}

test("conteúdo: seção Publicação no card", async ({ page }) => {
  test.setTimeout(150_000);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  const adminEmail = process.env.E2E_ADMIN_EMAIL;
  const adminPassword = process.env.E2E_ADMIN_PASSWORD;
  test.skip(!url || !secret || !adminEmail || !adminPassword, "Configure o Supabase e o admin de teste.");
  const admin = createClient(url!, secret!, { auth: { persistSession: false, autoRefreshToken: false } });
  // Cliente com página ou Instagram ligado (para o botão de programar aparecer).
  const { data: prof } = await admin.from("social_profiles").select("id, client_id, clients(organization_id)").not("client_id", "is", null).limit(1).maybeSingle();
  test.skip(!prof, "Nenhum perfil ligado a cliente para conferir.");
  const org = (Array.isArray(prof!.clients) ? prof!.clients[0] : prof!.clients as { organization_id: string })!.organization_id;
  const tag = randomBytes(3).toString("hex");
  const caption = `Legenda E2E ${tag} – não publicar`;
  let taskId: string | undefined;

  try {
    const { data: task, error } = await admin.from("tasks").insert({ organization_id: org, client_id: prof!.client_id, type: "conteudo", title: `Post E2E ${tag}`, status: "pendente" }).select("id").single();
    expect(error).toBeNull();
    taskId = task!.id;
    const { error: ce } = await admin.from("task_content").upsert({ task_id: taskId, format: "estatico", caption }, { onConflict: "task_id" });
    expect(ce).toBeNull();

    await login(page, adminEmail!, adminPassword!);
    await page.goto(`/tarefas/${taskId}`);
    const section = page.getByRole("region", { name: "Publicação" }).or(page.locator("section").filter({ has: page.getByRole("heading", { name: "Publicação", exact: true }) })).first();
    await expect(section).toBeVisible();
    await expect(section).toContainText("Ainda não foi programado");
    await section.getByRole("button", { name: "Programar publicação" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText(`Do cronograma: Post E2E ${tag}.`);
    await expect(dialog.getByRole("textbox", { name: /Legenda/ })).toHaveValue(caption);
    await page.keyboard.press("Escape");

    // Programação da demanda (cancelada, não sai) aparece na seção.
    const { error: pe } = await admin.from("post_schedules").insert({
      organization_id: org, client_id: prof!.client_id, profile_id: prof!.id, task_id: taskId, format: "feed", caption, images: [],
      scheduled_at: new Date(Date.now() + 7 * 86_400_000).toISOString(), status: "cancelado",
    });
    expect(pe, JSON.stringify(pe)).toBeNull();
    await page.reload();
    await expect(section.getByRole("list", { name: "Publicações programadas" })).toBeVisible();
  } finally {
    if (taskId) {
      await admin.from("post_schedules").delete().eq("task_id", taskId);
      await admin.from("tasks").delete().eq("id", taskId);
    }
  }
});
