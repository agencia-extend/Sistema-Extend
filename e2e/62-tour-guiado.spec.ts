import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

/**
 * Tour da função: cada papel recebe o roteiro do trabalho dele, que anda sozinho pelas telas. O tour de cada
 * tela abre pelo botão "?". O que foi visto fica no perfil (vale em outro aparelho). Usuários temporários .test,
 * apagados no fim (banco único, dados reais).
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const secret = process.env.SUPABASE_SECRET_KEY!;
const configured = Boolean(url && secret);

test.skip(!configured, "Defina as variáveis do Supabase de desenvolvimento.");

const admin = configured ? createClient(url, secret, { auth: { persistSession: false } }) : null!;
const stamp = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
const pw = `Senha${stamp}x9`;
let made: { id: string; email: string } | undefined;

async function makeUser(role: string) {
  const email = `tour.${role}.${stamp}@extend.test`;
  const { data: r } = await admin.from("roles").select("id").eq("key", role).single();
  const { data, error } = await admin.auth.admin.createUser({ email, password: pw, email_confirm: true, user_metadata: { full_name: `Tour ${role}`, role_id: r!.id } });
  if (error) throw error;
  made = { id: data.user.id, email };
}

async function login(page: Page) {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(made!.email);
  await page.getByLabel(/^Senha/).fill(pw);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("**/inicio**", { timeout: 30_000 });
}

async function seen(): Promise<string[]> {
  const { data } = await admin.from("profiles").select("preferences").eq("id", made!.id).single();
  return ((data?.preferences as { tours?: string[] })?.tours ?? []).slice().sort();
}

/** Repete até a página hidratar (logo depois de navegar o botão ainda não responde). */
async function untilOpen(page: Page, open: () => Promise<void>) {
  await expect(async () => {
    await open();
    await expect(page.locator("[data-tour-card]")).toBeVisible({ timeout: 3_000 });
  }).toPass({ timeout: 90_000 });
}

/** Avança até o fim, guardando o título e a tela de cada passo. */
async function walk(page: Page) {
  const card = page.locator("[data-tour-card]");
  const visited: { title: string; path: string }[] = [];
  for (let i = 0; i < 80; i++) {
    await expect(card).toBeVisible({ timeout: 15_000 });
    visited.push({ title: (await card.getByRole("heading").innerText()).trim(), path: new URL(page.url()).pathname });
    const next = card.getByRole("button", { name: "Próximo" });
    if ((await next.count()) === 0) {
      await card.getByRole("button", { name: "Concluir" }).click();
      break;
    }
    await next.click();
    // Próximo passo = balão de novo com outro título. Fim = nem balão nem "Abrindo a próxima tela…" por 1,5 s seguidos
    // (checar os dois uma vez só confunde o instante da troca de tela com o fim do tour).
    let ended = false;
    const quiet = async () => !(await card.isVisible()) && !(await page.getByText("Abrindo a próxima tela…").isVisible());
    await expect(async () => {
      if (await card.isVisible()) {
        expect((await card.getByRole("heading").innerText()).trim()).not.toBe(visited.at(-1)!.title);
        return;
      }
      expect(await quiet()).toBe(true);
      await page.waitForTimeout(1_500);
      expect(await quiet()).toBe(true);
      ended = true;
    }).toPass({ timeout: 30_000 });
    if (ended) break;
  }
  await expect(card).toBeHidden();
  return visited;
}

test.afterEach(async () => {
  if (made) await admin.auth.admin.deleteUser(made.id);
  made = undefined;
});

const EXPECTED: Record<string, { path: string; final: string }> = {
  social_media: { path: "/publicacoes", final: "Seu dia no social media" },
  gestor_trafego: { path: "/anuncios", final: "Seu dia no tráfego" },
  editor_video: { path: "/tarefas", final: "Seu dia na edição" },
  comercial: { path: "/comercial", final: "Seu dia no comercial" },
};

for (const role of Object.keys(EXPECTED)) {
  test(`tour da função ${role}: anda pelas telas do trabalho e grava o que foi visto`, async ({ page }) => {
    test.setTimeout(240_000);
    await makeUser(role);
    await login(page);
    await untilOpen(page, async () => {
      await page.getByRole("button", { name: /^Menu de / }).click({ timeout: 2_000 });
      await page.getByRole("menuitem", { name: "Rever o tour da minha função" }).click({ timeout: 2_000 });
    });
    const card = page.locator("[data-tour-card]");
    await expect(card.getByRole("heading", { name: "Boas-vindas ao Sistema Extend" })).toBeVisible();
    await expect(card.getByRole("button", { name: "Próximo" })).toBeFocused();

    const visited = await walk(page);
    const paths = [...new Set(visited.map((v) => v.path))];
    test.info().annotations.push({ type: "passos", description: visited.map((v) => `${v.path} · ${v.title}`).join(" | ") });

    expect(paths.length).toBeGreaterThan(2);
    expect(paths).toContain(EXPECTED[role].path);
    expect(visited.at(-1)!.title).toBe(EXPECTED[role].final);
    expect(paths).not.toContain("/sem-acesso");

    // Gravou o tour da função e o das telas visitadas (não abrem sozinhos depois).
    await expect.poll(seen).toContain(`funcao@2:${role}`);
    expect(await seen()).toContain("inicio@2");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  });
}

test("tour de tela pelo botão de ajuda: teclado, Esc e tela bloqueada", async ({ page }) => {
  test.setTimeout(120_000);
  await makeUser("social_media");
  await login(page);
  await page.goto("/tarefas");
  const card = page.locator("[data-tour-card]");
  await untilOpen(page, () => page.getByRole("button", { name: "Como funciona esta tela" }).click({ timeout: 2_000 }));
  await expect(card.getByRole("heading", { name: "Minhas tarefas" })).toBeVisible();
  await expect(card.getByText(/Minhas tarefas · passo 1 de \d+/)).toBeVisible();

  await page.keyboard.press("ArrowRight");
  await expect(card.getByRole("heading", { name: "O que é seu, em ordem" })).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(card.getByRole("heading", { name: "Minhas tarefas" })).toBeVisible();

  // A tela atrás fica bloqueada enquanto o tour está aberto.
  await page.mouse.click(5, 5);
  await expect(page).toHaveURL(/\/tarefas$/);

  await page.keyboard.press("Escape");
  await expect(card).toBeHidden();
  await expect.poll(seen).toEqual(["tarefas@2"]);
});
