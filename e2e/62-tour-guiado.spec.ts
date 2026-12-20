import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

/**
 * Tour guiado: o botão de ajuda abre o tour da tela, os passos apontam para o que o papel vê,
 * o tour geral sai pelo menu do usuário, e o que foi visto fica gravado no perfil (vale em outro aparelho).
 * Usuário temporário .test, apagado no fim (banco único, dados reais).
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const secret = process.env.SUPABASE_SECRET_KEY!;
const configured = Boolean(url && secret);

test.skip(!configured, "Defina as variáveis do Supabase de desenvolvimento.");

const admin = configured ? createClient(url, secret, { auth: { persistSession: false } }) : null!;
const stamp = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
const pw = `Senha${stamp}x9`;
const email = `tour.${stamp}@extend.test`;
let userId: string | undefined;

async function login(page: Page) {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel(/^Senha/).fill(pw);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("**/inicio**", { timeout: 30_000 });
}

/** Clica na ajuda até a página hidratar (logo depois de navegar o botão ainda não responde). */
async function openHelp(page: Page) {
  await expect(async () => {
    await page.getByRole("button", { name: "Como funciona esta tela" }).click({ timeout: 2_000 });
    await expect(page.getByRole("dialog")).toBeVisible({ timeout: 2_000 });
  }).toPass({ timeout: 90_000 });
}

async function seen(): Promise<string[]> {
  const { data } = await admin.from("profiles").select("preferences").eq("id", userId!).single();
  return ((data?.preferences as { tours?: string[] })?.tours ?? []).slice().sort();
}

test.beforeEach(async () => {
  const { data: r } = await admin.from("roles").select("id").eq("key", "social_media").single();
  const { data, error } = await admin.auth.admin.createUser({ email, password: pw, email_confirm: true, user_metadata: { full_name: `Tour ${stamp}`, role_id: r!.id } });
  if (error) throw error;
  userId = data.user.id;
});

test.afterEach(async () => {
  if (userId) await admin.auth.admin.deleteUser(userId);
  userId = undefined;
});

test("tour da tela, tour geral e o que foi visto gravado no perfil", async ({ page }) => {
  test.setTimeout(120_000);
  await login(page);
  await page.goto("/tarefas");

  // Tour da tela pelo botão de ajuda.
  const card = page.getByRole("dialog");
  await openHelp(page);
  await expect(card.getByRole("heading", { name: "Minhas tarefas" })).toBeVisible();
  await expect(card.getByText(/Minhas tarefas · passo 1 de \d+/)).toBeVisible();
  await expect(card.getByRole("button", { name: "Próximo" })).toBeFocused();

  // Teclado: seta para a direita avança, para a esquerda volta.
  await page.keyboard.press("ArrowRight");
  await expect(card.getByRole("heading", { name: "Lista ou quadro" })).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(card.getByRole("heading", { name: "Minhas tarefas" })).toBeVisible();

  // A tela atrás fica bloqueada enquanto o tour está aberto: o clique no menu não navega.
  await page.mouse.click(5, 5);
  await expect(page).toHaveURL(/\/tarefas$/);

  // Vai até o fim e conclui.
  for (let i = 0; i < 10 && (await card.getByRole("button", { name: "Próximo" }).count()) > 0; i++) {
    await card.getByRole("button", { name: "Próximo" }).click();
  }
  await card.getByRole("button", { name: "Concluir" }).click();
  await expect(card).toBeHidden();
  await expect.poll(seen).toEqual(["tarefas@1"]);
  // Nada de rolagem lateral com o tour fechado.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);

  // Tour geral pelo menu do usuário; Esc pula e também conta como visto.
  await page.getByRole("button", { name: /^Menu de / }).click();
  await page.getByRole("menuitem", { name: "Rever o tour do sistema" }).click();
  await expect(card.getByRole("heading", { name: "Boas-vindas ao Sistema Extend" })).toBeVisible();
  await card.getByRole("button", { name: "Próximo" }).click();
  // O passo do menu aponta para a barra lateral (computador) ou para a barra de baixo (celular).
  await expect(card.getByRole("heading", { name: "Menu" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(card).toBeHidden();
  await expect.poll(seen).toEqual(["geral@1", "tarefas@1"]);

  // Configurações tem o seu tour.
  await page.goto("/configuracoes/perfil");
  await openHelp(page);
  await expect(card.getByRole("heading", { name: "Configurações" })).toBeVisible();
  await card.getByRole("button", { name: "Fechar o tour" }).click();
  await expect.poll(seen).toEqual(["configuracoes@1", "geral@1", "tarefas@1"]);
});
