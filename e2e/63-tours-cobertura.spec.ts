import { writeFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { pageTourFor } from "../src/features/tour/tours";

/**
 * Cobertura dos tours de tela: um administrador temporário abre o tour de cada tela pelo botão "?" e percorre
 * tudo. Falha se uma tela não abre o tour dela ou mostra menos da metade dos passos (seletor quebrado). Os passos
 * que dependem de dado (lista vazia) podem faltar; o relatório fica em test-results/tours-cobertura-*.json.
 * Só lê telas; o usuário .test é apagado no fim.
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const secret = process.env.SUPABASE_SECRET_KEY!;
test.skip(!url || !secret, "Defina as variáveis do Supabase de desenvolvimento.");

const admin = url && secret ? createClient(url, secret, { auth: { persistSession: false } }) : null!;
const stamp = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
const pw = `Senha${stamp}x9`;
const email = `tour.cobertura.${stamp}@extend.test`;
let userId: string | undefined;

/** Um registro real de cada tipo, para abrir as telas de detalhe (só leitura). */
async function sample() {
  const one = async (t: string) => ((await admin.from(t).select("id").limit(1)).data?.[0]?.id as string | undefined) ?? null;
  return {
    client: ((await admin.from("clients").select("id").eq("status", "ativo").limit(1)).data?.[0]?.id as string | undefined) ?? null,
    task: ((await admin.from("tasks").select("id").not("workflow_step_id", "is", null).limit(1)).data?.[0]?.id as string | undefined) ?? null,
    board: await one("boards"),
    lead: await one("leads"),
    conversation: await one("wa_conversations"),
    campaign: await one("ad_campaigns"),
    training: await one("trainings"),
    role: await one("roles"),
    template: await one("proposal_templates"),
  };
}

test.beforeAll(async () => {
  const { data: r } = await admin.from("roles").select("id").eq("key", "admin").single();
  const { data, error } = await admin.auth.admin.createUser({ email, password: pw, email_confirm: true, user_metadata: { full_name: "Tour Cobertura", role_id: r!.id } });
  if (error) throw error;
  userId = data.user.id;
});

test.afterAll(async () => {
  if (userId) await admin.auth.admin.deleteUser(userId);
});

const tooWide: string[] = [];

async function tourOf(page: Page, route: string) {
  await page.goto(route);
  await page.waitForLoadState("networkidle").catch(() => {});
  // A tela cabe na largura do aparelho (no celular, algo que estoura faz o navegador encolher a página).
  const w = await page.evaluate(() => ({ inner: innerWidth, doc: document.documentElement.scrollWidth }));
  const vw = page.viewportSize()!.width;
  if (w.inner > vw + 1 || w.doc > vw + 1) tooWide.push(`${route} (${Math.max(w.inner, w.doc)}px numa tela de ${vw}px)`);
  const card = page.locator("[data-tour-card]");
  await expect(async () => {
    await page.getByRole("button", { name: /^(Como funciona esta tela|Tour da sua função)$/ }).click({ timeout: 2_000 });
    await expect(card).toBeVisible({ timeout: 3_000 });
  }).toPass({ timeout: 60_000 });
  const titles: string[] = [];
  for (let i = 0; i < 30; i++) {
    if (!(await card.isVisible())) break;
    const t = (await card.getByRole("heading").innerText()).trim();
    if (titles.at(-1) !== t) titles.push(t);
    const next = card.getByRole("button", { name: /^(Próximo|Concluir)$/ });
    await next.click({ timeout: 15_000 });
    await expect(async () => {
      if (await card.isVisible()) expect((await card.getByRole("heading").innerText()).trim()).not.toBe(t);
    }).toPass({ timeout: 15_000 });
  }
  return titles;
}

test("todas as telas abrem o seu tour e os passos acham o que apontam", async ({ page }, info) => {
  test.setTimeout(3_000_000);
  tooWide.length = 0;
  const s = await sample();
  const C = s.client!;
  const only = process.env.TOUR_ROUTES?.split(",");
  const routes = [
    "/inicio", "/tarefas", s.task && `/tarefas/${s.task}`, "/clientes", "/clientes/novo", "/clientes/importar", "/clientes/servicos",
    ...["", "/anuncios", "/area-do-cliente", "/arquivos", "/contratos", "/cronograma", "/demanda", "/ficha", "/gravacoes", "/historico", "/ideias", "/materiais", "/midias", "/quadros", "/redes", "/relatorios", "/reunioes", "/trafego"].map((t) => `/clientes/${C}${t}`),
    "/agenda", "/setores", "/setores/conteudo", "/quadros", s.board && `/quadros/${s.board}`,
    "/anuncios", "/anuncios/clientes", "/anuncios/campanhas", s.campaign && `/anuncios/campanhas/${s.campaign}`, "/anuncios/campanhas/nova", "/anuncios/conjuntos", "/anuncios/anuncios", "/anuncios/alertas", "/anuncios/relatorios", "/anuncios/google", "/anuncios/planos", "/anuncios/utms", "/anuncios/contas", "/anuncios/nomenclatura",
    "/trafego", "/relatorios", "/cronogramas", "/publicacoes", "/criativos", "/criativos/biblioteca", "/criativos/novo", "/calendario-marketing", "/producao", "/playbooks",
    "/comercial", "/comercial/leads", s.lead && `/comercial/leads/${s.lead}`, "/comercial/propostas", "/comercial/painel", "/comercial/importar", "/comercial/prospectador",
    "/atendimento", // No celular, a conversa aberta ocupa a tela inteira (como no WhatsApp) e cobre o topo: o tour do Atendimento
    // abre pela lista de conversas.
    s.conversation && info.project.name !== "celular" && `/atendimento/${s.conversation}`, "/atendimento/ajustes", "/treinamentos", s.training && `/treinamentos/${s.training}`,
    "/configuracoes/perfil", "/configuracoes/notificacoes", "/configuracoes/usuarios", `/configuracoes/usuarios/${userId}`, "/configuracoes/papeis", s.role && `/configuracoes/papeis/${s.role}`, "/configuracoes/servicos", "/configuracoes/onboarding", "/configuracoes/rotinas", "/configuracoes/fluxos", "/configuracoes/cadencias", "/configuracoes/funis", "/configuracoes/propostas", s.template && `/configuracoes/propostas/${s.template}`, "/configuracoes/setores", "/configuracoes/integracoes", "/configuracoes/acesso-contas", "/configuracoes/nomenclatura", "/configuracoes/relatorios", "/configuracoes/whatsapp", "/configuracoes/auditoria", "/configuracoes/privacidade",
  ].filter((r): r is string => typeof r === "string" && r !== "" && (!only || only.some((o) => r.includes(o))));

  await page.goto("/login");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel(/^Senha/).fill(pw);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("**/inicio**", { timeout: 30_000 });

  const report: { route: string; tour: string; shown: number; total: number; missing: string[]; titles: string[] }[] = [];
  for (const route of routes) {
    const tour = pageTourFor(new URL(route, "http://x").pathname)!;
    let shown: string[] = [];
    try {
      shown = await tourOf(page, route);
    } catch (e) {
      await page.screenshot({ path: `test-results/tour-erro-${info.project.name}-${route.replace(/\W+/g, "_").slice(0, 60)}.png` }).catch(() => {});
      shown = [`ERRO: ${(e as Error).message.split("\n")[0]}`];
    }
    report.push({ route, tour: tour.id, shown: shown.length, total: tour.steps.length, missing: tour.steps.map((x) => x.title).filter((t) => !shown.includes(t)), titles: shown });
  }
  writeFileSync(`test-results/tours-cobertura-${info.project.name}.json`, JSON.stringify(report, null, 1));

  const shown = report.reduce((n, r) => n + r.shown, 0);
  const total = report.reduce((n, r) => n + r.total, 0);
  console.log(`tours: ${shown}/${total} passos mostrados em ${report.length} telas`);
  const broken = report.filter((r) => r.shown === 0 || r.shown < r.total / 2).map((r) => `${r.route} (${r.shown}/${r.total}: ${r.missing.join(", ")})`);
  expect(broken).toEqual([]);
  expect(tooWide).toEqual([]);
});
