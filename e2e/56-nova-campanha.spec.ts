import { expect, test, type Page } from "@playwright/test";

/**
 * Nova campanha na Meta (como no HubSystem), sem criar nada: validação do formulário, busca de cidades na Meta e
 * "Conferir com a Meta" (validate_only) numa conta real. Criar de verdade fica para o gestor (aparece na conta do cliente).
 */
async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel(/^Senha/).fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("**/inicio**", { timeout: 30_000 });
}

test("anúncios: nova campanha conferida com a Meta", async ({ page }) => {
  test.setTimeout(180_000);
  const adminEmail = process.env.E2E_ADMIN_EMAIL;
  const adminPassword = process.env.E2E_ADMIN_PASSWORD;
  test.skip(!adminEmail || !adminPassword, "Configure o admin de teste.");
  await login(page, adminEmail!, adminPassword!);

  await page.goto("/anuncios/campanhas");
  await page.getByRole("link", { name: "Nova campanha" }).click();
  await expect(page.getByRole("heading", { name: "Nova campanha na Meta" })).toBeVisible();

  // Sem nome, texto e página: mensagens nos campos.
  await page.getByRole("button", { name: "Conferir com a Meta" }).click();
  await expect(page.getByText("Dê um nome à campanha.")).toBeVisible();
  await expect(page.getByText("Escreva o texto do anúncio.")).toBeVisible();

  await page.getByLabel(/^Nome da campanha/).fill("Teste E2E – conferência (não criar)");
  await page.getByRole("radio", { name: /Tráfego para o site/ }).click();
  await page.getByLabel(/^Orçamento por dia/).fill("3,00");
  await page.getByRole("button", { name: "Conferir com a Meta" }).click();
  await expect(page.getByText("A Meta pede pelo menos R$ 6,00 por dia.")).toBeVisible();
  await page.getByLabel(/^Orçamento por dia/).fill("20,00");

  // Busca de cidades pela Meta.
  await page.getByLabel(/^Onde mostrar/).fill("Araranguá");
  const city = page.getByRole("list", { name: "Locais encontrados" }).getByRole("button", { name: /Araranguá/ }).first();
  await expect(city).toBeVisible({ timeout: 30_000 });
  await city.click();
  await expect(page.getByRole("list", { name: "Locais escolhidos" })).toContainText("Araranguá");

  const pageSelect = page.getByRole("combobox", { name: "Página do Facebook" });
  if ((await pageSelect.innerText()).includes("Escolha a página")) {
    await pageSelect.click();
    await page.getByRole("option").first().click();
  }
  await page.getByLabel(/^Texto principal/).fill("Teste automático do sistema. Não publicar.");
  await page.getByLabel(/^Link de destino/).fill("https://agenciaextend.com.br");
  await page.getByRole("button", { name: "Conferir com a Meta" }).click();
  await expect(page.getByText("A Meta conferiu a campanha. Pode criar.")).toBeVisible({ timeout: 60_000 });
});
