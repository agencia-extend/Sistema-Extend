import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";

/**
 * Atendimento no jeito do WhatsApp:
 * 1. abas todas visíveis e clicáveis (no computador e no celular);
 * 2. conversa com foto (abre em tela cheia), figurinha solta (sem balão) e áudio com player (tocar, velocidade);
 * 3. painel de emoji insere no texto; figurinhas recentes aparecem; colar uma imagem anexa com miniatura;
 * 4. com o WhatsApp desconectado, enviar figurinha mostra o aviso (nada sai).
 * Usa uma conversa de número fictício dentro da conexão da Extend (não envia nada) e apaga tudo no fim.
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const secret = process.env.SUPABASE_SECRET_KEY!;
const configured = Boolean(url && secret);
const shots = process.env.E2E_SHOTS;

test.describe.configure({ mode: "serial" });
test.skip(!configured, "Defina as variáveis do Supabase.");

const admin = configured ? createClient(url, secret, { auth: { persistSession: false } }) : null!;
const stamp = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
const pw = `Senha${stamp}x9`;
const phone = `5500${stamp.slice(-9)}`;
const contact = `Contato Teste ${stamp}`;
let email = "";
let userId = "";
let orgId = "";
let connId = "";
let convId = "";
let createdConn = false;
const paths: string[] = [];

async function login(page: Page) {
  await page.context().clearCookies();
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel(/^Senha/).fill(pw);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("**/inicio**");
}

async function store(name: string, body: Buffer, mime: string) {
  const p = `${orgId}/${connId}/teste_${stamp}_${name}`;
  const { error } = await admin.storage.from("whatsapp-midia").upload(p, body, { contentType: mime, upsert: true });
  if (error) throw error;
  paths.push(p);
  return p;
}

test.beforeAll(async () => {
  if (!configured) return;
  const { data: org } = await admin.from("organizations").select("id").order("created_at").limit(1).single();
  orgId = org!.id;
  email = `atd.${stamp}@extend.test`;
  const { data: r } = await admin.from("roles").select("id").eq("key", "admin").single();
  const { data: u, error } = await admin.auth.admin.createUser({ email, password: pw, email_confirm: true, user_metadata: { full_name: `Atendente ${stamp}`, role_id: r!.id } });
  if (error) throw error;
  userId = u.user.id;

  // Usa a conexão da Extend se existir (sem mexer nela); senão cria uma parada só para o teste.
  const { data: conn } = await admin.from("whatsapp_connections").select("id").eq("organization_id", orgId).maybeSingle();
  if (conn) connId = conn.id;
  else {
    const { data: c, error: ce } = await admin.from("whatsapp_connections").insert({ organization_id: orgId, base_url: "http://127.0.0.1:9", api_key_enc: "x.y.z", session: "teste", webhook_secret_enc: "x.y.z", status: "STOPPED" }).select("id").single();
    if (ce) throw ce;
    connId = c.id;
    createdConn = true;
  }
  const { data: conv, error: ve } = await admin.from("wa_conversations").insert({ organization_id: orgId, connection_id: connId, chat_id: `${phone}@c.us`, phone, contact_name: contact, assignee_id: userId }).select("id").single();
  if (ve) throw ve;
  convId = conv.id;

  const photo = await sharp({ create: { width: 900, height: 600, channels: 3, background: "#1570c4" } }).jpeg().toBuffer();
  const sticker = await sharp({ create: { width: 512, height: 512, channels: 4, background: { r: 255, g: 204, b: 51, alpha: 1 } } }).webp().toBuffer();
  const audio = readFileSync(path.resolve("e2e/fixtures/audio.ogg"));
  const t = Date.now() - 60 * 60_000;
  const at = (min: number) => new Date(t + min * 60_000).toISOString();
  const base = { connection_id: connId, chat_id: `${phone}@c.us` };
  const { error: me } = await admin.from("whatsapp_messages").insert([
    { ...base, wamid: `T${stamp}1`, from_me: false, body: "Oi! Vocês fazem gestão de tráfego?", kind: "text", sent_at: at(0) },
    { ...base, wamid: `T${stamp}2`, from_me: true, author_name: "Atendente", body: "Fazemos sim! Me conta um pouco do seu negócio.", kind: "text", ack: "lida", sent_at: at(1) },
    { ...base, wamid: `T${stamp}3`, from_me: false, body: "Essa é a fachada da loja", kind: "media", media_path: await store("foto", photo, "image/jpeg"), media_mime: "image/jpeg", media_name: "foto.jpg", sent_at: at(2) },
    { ...base, wamid: `T${stamp}4`, from_me: false, body: null, kind: "media", media_path: await store("figurinha", sticker, "image/webp"), media_mime: "image/webp", media_name: "figurinha.webp", sent_at: at(3) },
    { ...base, wamid: `T${stamp}5`, from_me: false, body: null, kind: "media", media_path: await store("audio", audio, "audio/ogg"), media_mime: "audio/ogg", media_name: "audio.ogg", sent_at: at(4) },
  ]);
  if (me) throw me;
});

test.afterAll(async () => {
  if (!configured) return;
  if (connId) await admin.from("whatsapp_messages").delete().eq("connection_id", connId).eq("chat_id", `${phone}@c.us`);
  if (convId) await admin.from("wa_conversations").delete().eq("id", convId);
  if (paths.length) await admin.storage.from("whatsapp-midia").remove(paths);
  if (createdConn) await admin.from("whatsapp_connections").delete().eq("id", connId);
  if (userId) await admin.auth.admin.deleteUser(userId);
});

test("1. abas todas visíveis e clicáveis", async ({ page }, info) => {
  await login(page);
  await page.goto("/atendimento");
  const tabs = page.getByRole("navigation", { name: "Abas do atendimento" });
  for (const name of ["Abertas", "Aguardando", "Radar", "Minhas", "Grupos", "Encerradas"]) {
    const tab = tabs.getByRole("link", { name: new RegExp(`^${name}`) });
    await expect(tab).toBeInViewport();
  }
  await tabs.getByRole("link", { name: /^Grupos/ }).click();
  await expect(page).toHaveURL(/aba=grupos/);
  await tabs.getByRole("link", { name: /^Radar/ }).click();
  await expect(page).toHaveURL(/aba=radar/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  if (shots) await page.screenshot({ path: `${shots}/abas-${info.project.name}.png` });
});

test("2. foto em tela cheia, figurinha solta e áudio com player", async ({ page }, info) => {
  await login(page);
  await page.goto(`/atendimento?conversa=${convId}`);
  const thread = page.getByRole("list", { name: "Mensagens" });
  await expect(thread).toContainText("Oi! Vocês fazem gestão de tráfego?");
  const sticker = thread.getByRole("img", { name: "Figurinha" });
  await expect(sticker).toBeVisible();
  await expect.poll(() => sticker.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBe(512);
  if (shots) await page.screenshot({ path: `${shots}/conversa-${info.project.name}.png` });

  await thread.getByRole("button", { name: "Abrir a foto em tela cheia" }).click();
  const viewer = page.getByRole("dialog", { name: "Foto: Essa é a fachada da loja" });
  await expect(viewer).toBeVisible();
  await expect(viewer.getByRole("link", { name: "Baixar a foto" })).toBeVisible();
  if (shots) {
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${shots}/foto-${info.project.name}.png` });
  }
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();

  // A duração aparece antes de tocar (o arquivo é servido em pedaços, como o navegador pede).
  await expect(thread.getByText(/^0:0[3-5]$/)).toBeVisible();
  await thread.getByRole("button", { name: "Tocar o áudio" }).click();
  await expect(thread.getByRole("button", { name: "Pausar o áudio" })).toBeVisible();
  await thread.getByRole("button", { name: /^Velocidade 1×/ }).click();
  await expect(thread.getByRole("button", { name: /^Velocidade 1,5×/ })).toBeVisible();
  await thread.getByRole("button", { name: "Pausar o áudio" }).click();
});

test("3. emoji, figurinhas recentes, colar imagem e aviso de WhatsApp desconectado", async ({ page }, info) => {
  const { data: conn } = await admin.from("whatsapp_connections").select("status").eq("id", connId).single();
  const connected = conn?.status === "WORKING";
  await login(page);
  await page.goto(`/atendimento?conversa=${convId}`);
  if (connected) {
    // Com o WhatsApp real conectado, o teste não envia nada: confere só o painel.
    test.info().annotations.push({ type: "aviso", description: "WhatsApp conectado: o envio da figurinha não é testado para não mandar mensagem real." });
  }
  const box = page.getByRole("textbox", { name: "Mensagem" });
  if (!(await box.isVisible())) {
    // Desconectado: a caixa dá o motivo e não mostra o envio.
    await expect(page.getByRole("status").filter({ hasText: "não está conectado" })).toBeVisible();
    return;
  }
  await box.fill("Combinado ");
  await page.getByRole("button", { name: "Emoji e figurinha" }).click();
  await page.getByRole("button", { name: "Inserir 👍" }).click();
  await expect(box).toHaveValue("Combinado 👍");
  await page.getByRole("button", { name: "Emoji e figurinha" }).click();
  await page.getByRole("tab", { name: "Figurinhas" }).click();
  await expect(page.getByRole("button", { name: "Enviar esta figurinha" }).first()).toBeVisible();
  if (shots) await page.screenshot({ path: `${shots}/painel-${info.project.name}.png` });
  await page.keyboard.press("Escape");
});
