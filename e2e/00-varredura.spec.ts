import { writeFileSync, mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

/**
 * Varredura do sistema: um usuário de cada papel entra e abre todas as telas do próprio menu
 * (e de Configurações), um cliente com todas as abas, uma demanda e um treinamento.
 * Confere que cada tela abre sem erro, sem falha no navegador, com título, e que as telas
 * fora do menu daquele papel ficam bloqueadas. Grava o tempo de cada tela em test-results/varredura.json.
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const secret = process.env.SUPABASE_SECRET_KEY!;
const configured = Boolean(url && secret && process.env.E2E_ADMIN_EMAIL);

test.skip(!configured, "Defina as variáveis E2E_* e do Supabase de desenvolvimento.");
test.setTimeout(900_000);

const admin = configured ? createClient(url, secret, { auth: { persistSession: false } }) : null!;
const stamp = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
const pw = `Senha${stamp}x9`;

const ROLES = ["admin", "gerente_trafego", "gestor_trafego", "coord_conteudo", "social_media", "editor_video", "designer", "gravacao", "sites", "comercial", "atendimento", "leitura"];
const MENU = [
  "/inicio", "/tarefas", "/clientes", "/agenda", "/setores", "/quadros", "/anuncios", "/anuncios/alertas", "/trafego", "/relatorios", "/cronogramas",
  "/publicacoes", "/criativos", "/calendario-marketing", "/producao", "/playbooks", "/comercial", "/atendimento", "/treinamentos",
];
const SETTINGS = [
  "/configuracoes/perfil", "/configuracoes/notificacoes", "/configuracoes/usuarios", "/configuracoes/papeis", "/configuracoes/servicos",
  "/configuracoes/onboarding", "/configuracoes/rotinas", "/configuracoes/fluxos", "/configuracoes/cadencias", "/configuracoes/funis", "/configuracoes/propostas", "/configuracoes/setores",
  "/configuracoes/integracoes", "/configuracoes/acesso-contas", "/configuracoes/nomenclatura", "/configuracoes/relatorios", "/configuracoes/whatsapp", "/configuracoes/auditoria", "/configuracoes/privacidade",
];
const users: string[] = [];

// Sobras de uma rodada interrompida (processo encerrado antes do fim): apaga usuários da varredura com mais de 1 hora.
test.beforeAll(async () => {
  if (!configured) return;
  const { data } = await admin.auth.admin.listUsers({ perPage: 1000 });
  const old = Date.now() - 3_600_000;
  for (const u of data?.users ?? []) {
    if (/^varredura..*@extend.test$/.test(u.email ?? "") && Date.parse(u.created_at) < old) await admin.auth.admin.deleteUser(u.id);
  }
});

// Cada teste apaga o próprio usuário ao terminar (passando ou falhando), sem esperar o fim da rodada.
test.afterEach(async () => {
  if (!configured) return;
  while (users.length) await admin.auth.admin.deleteUser(users.pop()!);
});
const timings: { role: string; path: string; ms: number }[] = [];

async function login(page: Page, email: string) {
  await page.context().clearCookies();
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel(/^Senha/).fill(pw);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("**/inicio**");
}

/** Abre a tela e confere: sem erro, com título, sem falha no navegador. */
async function visit(page: Page, role: string, path: string, problems: string[]) {
  const t0 = Date.now();
  const res = await page.goto(path, { waitUntil: "load" });
  timings.push({ role, path, ms: Date.now() - t0 });
  const where = `${role} ${path}`;
  if (!res || res.status() >= 500) problems.push(`${where}: resposta ${res?.status()}`);
  if (await page.getByText("Não foi possível carregar esta página").count()) problems.push(`${where}: tela de erro`);
  await expect(page.locator("h1").first(), `${where}: sem título`).toBeVisible();
}

for (const role of ROLES) {
  test(`papel ${role}: todas as telas do menu abrem e o resto fica fechado`, async ({ page }) => {
    test.skip(test.info().project.name !== "desktop", "A varredura usa o menu lateral do computador.");
    const { data: r } = await admin.from("roles").select("id, name").eq("key", role).single();
    const email = `varredura.${role}.${stamp}@extend.test`;
    const { data, error } = await admin.auth.admin.createUser({ email, password: pw, email_confirm: true, user_metadata: { full_name: `Varredura ${r!.name} ${stamp}`, role_id: r!.id } });
    if (error) throw error;
    users.push(data.user.id);

    const problems: string[] = [];
    page.on("pageerror", (e) => problems.push(`${role} ${page.url()}: erro no navegador: ${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error" && !/favicon|Failed to load resource: the server responded with a status of 404/.test(m.text())) problems.push(`${role} ${page.url()}: console: ${m.text().slice(0, 200)}`);
    });

    await login(page, email);
    const menu = page.getByRole("navigation", { name: "Menu principal" });
    const visible = new Set<string>();
    for (const href of MENU) if (await menu.locator(`a[href="${href}"]`).count()) visible.add(href);
    expect(visible.has("/inicio")).toBe(true);

    for (const path of MENU) {
      if (visible.has(path)) {
        await visit(page, role, path, problems);
        await expect(page.locator("h1").first()).not.toHaveText("Sem acesso");
        expect(page.url(), `${role} abre ${path}`).not.toContain("sem-acesso");
      } else {
        await page.goto(path).catch(() => undefined); // o redirecionamento pode interromper o carregamento
        await expect(page, `${role} não deveria abrir ${path}`).toHaveURL(/sem-acesso/);
      }
    }

    // Configurações: o que aparece na lista abre; o resto fica fechado.
    await visit(page, role, "/configuracoes", problems);
    const settingsVisible = new Set<string>();
    for (const href of SETTINGS) if (await page.locator(`main a[href="${href}"]`).count()) settingsVisible.add(href);
    for (const path of SETTINGS) {
      if (settingsVisible.has(path)) {
        await visit(page, role, path, problems);
      } else {
        await page.goto(path).catch(() => undefined); // o redirecionamento pode interromper o carregamento
        await expect(page, `${role} não deveria abrir ${path}`).toHaveURL(/sem-acesso/);
      }
    }

    // Detalhes: primeiro cliente com todas as abas, primeira demanda e primeiro treinamento.
    if (visible.has("/clientes")) {
      await page.goto("/clientes");
      const first = page.locator('main a[href^="/clientes/"]').filter({ hasNotText: /Novo|Importar/ }).first();
      if (await first.count()) {
        const href = (await first.getAttribute("href"))!.split("?")[0];
        if (/^\/clientes\/[0-9a-f-]{36}$/.test(href)) {
          await visit(page, role, href, problems);
          const tabs = await page.getByRole("navigation", { name: "Seções do cliente" }).getByRole("link").evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
          for (const tab of tabs.slice(1)) await visit(page, role, tab, problems);
        }
      }
    }
    if (visible.has("/comercial")) {
      await page.goto("/comercial");
      const tabs = await page.getByRole("navigation", { name: "Seções do comercial" }).getByRole("link").evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
      for (const tab of tabs.slice(1)) await visit(page, role, tab, problems);
    }
    // Anúncios: todas as abas e o detalhe da primeira campanha da lista.
    if (visible.has("/anuncios")) {
      await page.goto("/anuncios");
      const tabs = await page.getByRole("navigation", { name: "Seções de anúncios" }).getByRole("link").evaluateAll((as) => as.map((a) => a.getAttribute("href")!.split("?")[0]));
      for (const tab of tabs.slice(1)) await visit(page, role, tab, problems);
      await page.goto("/anuncios/campanhas?periodo=30d");
      const c = page.locator('main a[href^="/anuncios/campanhas/"]').filter({ hasNotText: /Nova campanha/ }).first();
      if (await c.count()) await visit(page, role, (await c.getAttribute("href"))!, problems);
    }
    // Setores: a visão de cada setor que aparece.
    if (visible.has("/setores")) {
      await page.goto("/setores");
      const sectors = await page.locator('main a[href^="/setores/"]').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute("href")!.split("?")[0]))]);
      for (const sec of sectors.slice(0, 6)) await visit(page, role, sec, problems);
    }
    // Uma demanda (página do card).
    if (visible.has("/tarefas")) {
      const { data: t } = await admin.from("tasks").select("id").is("deleted_at", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
      if (t) {
        await page.goto(`/tarefas/${t.id}`).catch(() => undefined);
        if (!page.url().includes("sem-acesso") && !(await page.getByRole("heading", { name: "Página não encontrada" }).count())) await visit(page, role, `/tarefas/${t.id}`, problems);
      }
    }
    if (visible.has("/treinamentos")) {
      await page.goto("/treinamentos");
      const t = page.locator('main a[href^="/treinamentos/"]').first();
      if (await t.count()) await visit(page, role, (await t.getAttribute("href"))!, problems);
    }

    expect(problems, problems.join("\n")).toEqual([]);
  });
}

test.afterAll(async () => {
  if (!configured) return;
  if (timings.length) {
    const dir = process.env.VARREDURA_DIR ?? "test-results";
    mkdirSync(dir, { recursive: true });
    writeFileSync(`${dir}/varredura-${process.env.VARREDURA_TAG ?? "local"}-${test.info().workerIndex}.json`, JSON.stringify(timings, null, 2));
  }
});
