import { randomBytes } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

/**
 * RF-DSH-03 na visão do setor: filtro por serviço (com "Avulsas") e período personalizado de/até, na URL.
 * Cria um cliente temporário com duas demandas no setor Conteúdo e apaga tudo no fim (banco único, dados reais).
 */
async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel(/^Senha/).fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("**/inicio**", { timeout: 30_000 });
}

test("visão do setor: filtro por serviço e período personalizado", async ({ page }) => {
  test.setTimeout(150_000);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  const adminEmail = process.env.E2E_ADMIN_EMAIL;
  const adminPassword = process.env.E2E_ADMIN_PASSWORD;
  test.skip(!url || !secret || !adminEmail || !adminPassword, "Configure o Supabase e o admin de teste.");
  const admin = createClient(url!, secret!, { auth: { persistSession: false, autoRefreshToken: false } });
  const tag = randomBytes(3).toString("hex");
  const comServico = `Painel E2E ${tag} com serviço`;
  const avulsa = `Painel E2E ${tag} avulsa`;
  let clientId: string | undefined;

  try {
    const { data: sector } = await admin.from("sectors").select("id, organization_id").eq("key", "conteudo").single();
    const { data: service } = await admin.from("service_catalog").select("id, name").eq("key", "gerenciamento").single();
    expect(sector && service).toBeTruthy();
    const { data: client, error: ce } = await admin.from("clients").insert({ organization_id: sector!.organization_id, name: `Cliente Painel E2E ${tag}`, status: "ativo" }).select("id").single();
    expect(ce).toBeNull();
    clientId = client!.id;
    const { error: te } = await admin.from("tasks").insert([
      { organization_id: sector!.organization_id, client_id: clientId, sector_id: sector!.id, service_id: service!.id, type: "conteudo", title: comServico, status: "pendente", created_at: "2026-11-10T15:00:00Z" },
      { organization_id: sector!.organization_id, client_id: clientId, sector_id: sector!.id, type: "conteudo", title: avulsa, status: "pendente", created_at: "2026-11-20T15:00:00Z" },
    ]);
    expect(te).toBeNull();

    await login(page, adminEmail!, adminPassword!);
    const base = `/setores/conteudo?visao=lista&cliente=${clientId}`;
    await page.goto(base);
    await expect(page.getByText(comServico)).toBeVisible();
    await expect(page.getByText(avulsa)).toBeVisible();

    // Serviço
    await page.getByRole("combobox", { name: "Serviço" }).click();
    await page.getByRole("option", { name: service!.name }).click();
    await expect(page).toHaveURL(/servico=/);
    await expect(page.getByText(comServico)).toBeVisible();
    await expect(page.getByText(avulsa)).toHaveCount(0);
    await page.getByRole("combobox", { name: "Serviço" }).click();
    await page.getByRole("option", { name: "Avulsas (sem serviço)" }).click();
    await expect(page.getByText(avulsa)).toBeVisible();
    await expect(page.getByText(comServico)).toHaveCount(0);

    // Período personalizado: abre com o mês atual (dezembro), em que nenhuma das duas foi criada.
    await page.goto(base);
    await page.getByRole("combobox", { name: "Período" }).click();
    await page.getByRole("option", { name: "Personalizado" }).click();
    await expect(page).toHaveURL(/periodo=personalizado&de=\d{4}-\d{2}-01&ate=\d{4}-\d{2}-\d{2}/);
    await expect(page.getByText("Nenhuma demanda com esses filtros")).toBeVisible();
    await page.getByLabel("De", { exact: true }).fill("2026-11-01");
    await expect(page).toHaveURL(/de=2026-11-01/);
    await page.getByLabel("Até", { exact: true }).fill("2026-11-15");
    await expect(page).toHaveURL(/ate=2026-11-15/);
    await expect(page.getByText(comServico)).toBeVisible();
    await expect(page.getByText(avulsa)).toHaveCount(0);

    // Datas trocadas: mensagem clara.
    await page.goto(`${base}&periodo=personalizado&de=2026-11-20&ate=2026-11-01`);
    await expect(page.getByRole("alert").filter({ hasText: "A data inicial é depois da final." })).toBeVisible();

    // Limpar filtros volta tudo.
    await page.getByRole("button", { name: "Limpar filtros" }).click();
    await expect(page).not.toHaveURL(/periodo=|cliente=/);
  } finally {
    if (clientId) {
      const { error: td } = await admin.from("tasks").delete().eq("client_id", clientId);
      expect(td, "Remover as demandas temporárias").toBeNull();
      const { error: cd } = await admin.from("clients").delete().eq("id", clientId);
      expect(cd, "Remover o cliente temporário").toBeNull();
    }
  }
});
