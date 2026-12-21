// Backup diário (Supabase gratuito não guarda backups restauráveis; decisão "um banco só", docs/06).
//   node scripts/backup-db.mjs                 → banco + arquivos do Storage no computador e cópia cifrada no Drive da agência
//   node scripts/backup-db.mjs --abrir <arq>   → decifra uma cópia baixada do Drive (gera o .tar.gz ao lado)
//
// 1. Banco: pg_dump (imagem postgres:17 no Docker; abre o Docker Desktop se estiver fechado) em
//    <pasta>/extend-AAAA-MM-DD_HHMM.dump, formato custom (restaurar com pg_restore). Guarda 30 dias.
// 2. Arquivos do Storage: espelho em <pasta>/storage/<bucket>/<caminho> (baixa só o que é novo ou mudou; nunca apaga).
// 3. Fora do computador: .tar.gz com o dump e o Storage, cifrado com AES-256-GCM (BACKUP_ENCRYPTION_KEY, também
//    guardada na Vercel), enviado para a pasta "Sistema Extend - Backups" do Drive da agência (conexão do sistema).
//    No Drive ficam 30 dias de cópias diárias e, por um ano, a do dia 1º de cada mês.
// 4. Falhou? Registra em backup.log e avisa os administradores no sistema (sino + push).
// Pasta: BACKUP_DIR em .env.local ou D:\MEU SERVIDOR\Backups\extend.
import { spawn, spawnSync } from "node:child_process";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { createClient } from "@supabase/supabase-js";
import postgres from "postgres";
import { loadEnv } from "./env.mjs";

loadEnv();
const dir = process.env.BACKUP_DIR || "D:\\MEU SERVIDOR\\Backups\\extend";
const KEEP_DAYS = 30;
const DRIVE_MONTHLY_DAYS = 400;
const IMAGE = "postgres:17.6-alpine";
const DOCKER_DESKTOP = "C:\\Program Files\\Docker\\Docker\\Docker Desktop.exe";
const DRIVE_FOLDER = "Sistema Extend - Backups";
const MAGIC = Buffer.from("EXTBK1");

mkdirSync(dir, { recursive: true });
const log = (m) => {
  const line = `${new Date().toISOString()} ${m}`;
  console.log(line);
  appendFileSync(join(dir, "backup.log"), line + "\n");
};
const hide = (s) => String(s ?? "").replace(/postgres(ql)?:\/\/[^\s"]+/g, "<banco>").replace(/ya29\.[\w-]+/g, "<token>");

function backupKey() {
  const k = Buffer.from((process.env.BACKUP_ENCRYPTION_KEY ?? "").trim(), "base64");
  if (k.length !== 32) throw new Error("BACKUP_ENCRYPTION_KEY ausente ou inválida em .env.local (32 bytes em base64).");
  return k;
}

// ---------- abrir uma cópia do Drive ----------
if (process.argv[2] === "--abrir") {
  const file = process.argv[3];
  if (!file || !existsSync(file)) {
    console.error("Uso: node scripts/backup-db.mjs --abrir <arquivo .enc baixado do Drive>");
    process.exit(1);
  }
  const buf = readFileSync(file);
  if (!buf.subarray(0, MAGIC.length).equals(MAGIC)) throw new Error("Arquivo não é um backup cifrado do Sistema Extend.");
  const iv = buf.subarray(MAGIC.length, MAGIC.length + 12);
  const tag = buf.subarray(MAGIC.length + 12, MAGIC.length + 28);
  const d = createDecipheriv("aes-256-gcm", backupKey(), iv);
  d.setAuthTag(tag);
  const out = file.replace(/\.enc$/, "");
  writeFileSync(out, Buffer.concat([d.update(buf.subarray(MAGIC.length + 28)), d.final()]));
  console.log(`Pronto: ${out}\nExtraia com: tar -xzf "${out}"  (tem o .dump do banco e a pasta storage).`);
  process.exit(0);
}

// ---------- aviso de falha ----------
const problems = [];
async function alertAdmins() {
  if (!problems.length || !process.env.SUPABASE_DB_URL) return;
  try {
    const sql = postgres(process.env.SUPABASE_DB_URL, { ssl: "require", max: 1, onnotice: () => {} });
    const test = (process.env.TESTE_LOGIN_EMAIL ?? "").toLowerCase();
    const admins = await sql`
      select p.id, p.organization_id from public.profiles p
      join public.user_roles ur on ur.user_id = p.id join public.roles r on r.id = ur.role_id
      join auth.users u on u.id = p.id
      where r.key = 'admin' and p.is_active and u.email not like '%.test' and lower(u.email) <> ${test}`;
    const day = new Date().toISOString().slice(0, 10);
    for (const a of admins) {
      await sql`insert into public.notifications (organization_id, user_id, kind, title, body, href, dedupe_key)
        values (${a.organization_id}, ${a.id}, 'system', 'O backup do sistema falhou',
          ${problems.join(" ").slice(0, 990)}, '/inicio', ${"backup:" + day})
        on conflict do nothing`;
    }
    await sql.end();
  } catch (e) {
    log(`ERRO ao avisar no sistema: ${hide(e.message)}`);
  }
}
const fail = (m) => {
  log(`ERRO: ${m}`);
  problems.push(m);
};

// ---------- 1. banco ----------
async function dockerUp() {
  if (spawnSync("docker", ["info"], { stdio: "ignore" }).status === 0) return true;
  if (existsSync(DOCKER_DESKTOP)) {
    log("Docker fechado: abrindo o Docker Desktop.");
    spawn(DOCKER_DESKTOP, [], { detached: true, stdio: "ignore" }).unref();
  }
  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 5000));
    if (spawnSync("docker", ["info"], { stdio: "ignore" }).status === 0) return true;
  }
  return false;
}

const stamp = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" })
  .format(new Date()).replace(" ", "_").replace(":", "");
const file = `extend-${stamp}.dump`;
let dumpOk = false;

// pg_dump 17 instalado na máquina (VPS, infra/vps) dispensa o Docker; senão usa a imagem postgres:17 (computador).
const nativePgDump = /\b17\.\d+/.test(spawnSync("pg_dump", ["--version"], { encoding: "utf8" }).stdout ?? "");

if (!process.env.SUPABASE_DB_URL) fail("SUPABASE_DB_URL não está em .env.local.");
else if (!nativePgDump && !(await dockerUp())) fail("o Docker não abriu em 5 minutos, então o banco não foi copiado.");
else {
  // A senha vai por variável de ambiente (PGURL), sem aparecer na linha de comando nem no log.
  const env = { ...process.env, PGURL: process.env.SUPABASE_DB_URL };
  const r = nativePgDump
    ? spawnSync("sh", ["-c", `pg_dump "$PGURL" -Fc --no-owner --no-privileges -f "${join(dir, file)}.part" && mv "${join(dir, file)}.part" "${join(dir, file)}"`], { env, encoding: "utf8" })
    : spawnSync(
        "docker",
        ["run", "--rm", "-e", "PGURL", "-v", `${dir}:/backup`, IMAGE,
          "sh", "-c", `pg_dump "$PGURL" -Fc --no-owner --no-privileges -f /backup/${file}.part && mv /backup/${file}.part /backup/${file}`],
        { env, encoding: "utf8" },
      );
  if (r.status !== 0) fail(`pg_dump: ${hide((r.stderr || r.error?.message || "").trim().split("\n").slice(-3).join(" | "))}`);
  else {
    const size = statSync(join(dir, file)).size;
    if (size < 1024 * 1024) fail(`backup pequeno demais (${size} bytes), confira ${file}.`);
    else {
      dumpOk = true;
      log(`ok banco ${file} (${(size / 1024 / 1024).toFixed(1)} MB)`);
    }
  }
}

// ---------- 2. arquivos do Storage ----------
const storageDir = join(dir, "storage");
const db = process.env.SUPABASE_SECRET_KEY
  ? createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } })
  : null;
if (db && process.env.SUPABASE_DB_URL) {
  try {
    const sql = postgres(process.env.SUPABASE_DB_URL, { ssl: "require", max: 1, onnotice: () => {} });
    const objects = await sql`select bucket_id, name, coalesce((metadata->>'size')::bigint, -1) as size from storage.objects
      where name not like '%/.emptyFolderPlaceholder'`;
    await sql.end();
    let fetched = 0;
    for (const o of objects) {
      const target = join(storageDir, o.bucket_id, ...o.name.split("/"));
      if (existsSync(target) && statSync(target).size === Number(o.size)) continue;
      const { data, error } = await db.storage.from(o.bucket_id).download(o.name);
      if (error) throw new Error(`${o.bucket_id}/${o.name}: ${error.message}`);
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, Buffer.from(await data.arrayBuffer()));
      fetched++;
    }
    log(`ok arquivos: ${objects.length} no Storage, ${fetched} baixados agora`);
  } catch (e) {
    fail(`arquivos do Storage: ${hide(e.message)}`);
  }
}

// ---------- 3. cópia cifrada no Drive da agência ----------
async function driveAccessToken(sql) {
  const [conn] = await sql`select refresh_token_enc from public.integration_connections
    where provider = 'google' and purpose = 'drive' and owner_kind = 'agency' and status = 'active' limit 1`;
  if (!conn?.refresh_token_enc) throw new Error("o Drive da agência não está conectado (Configurações › Integrações).");
  const [iv, tag, data] = conn.refresh_token_enc.split(".");
  const k = Buffer.from((process.env.TOKEN_ENCRYPTION_KEY ?? "").trim(), "base64");
  const d = createDecipheriv("aes-256-gcm", k, Buffer.from(iv, "base64"));
  d.setAuthTag(Buffer.from(tag, "base64"));
  const refresh = Buffer.concat([d.update(Buffer.from(data, "base64")), d.final()]).toString("utf8");
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refresh, client_id: process.env.GOOGLE_CLIENT_ID, client_secret: process.env.GOOGLE_CLIENT_SECRET }),
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || !j.access_token) throw new Error(`o Google recusou o acesso ao Drive (${j.error ?? res.status}); reconecte em Configurações › Integrações.`);
  return j.access_token;
}

async function drive(token, url, init = {}) {
  const res = await fetch(url, { ...init, headers: { Authorization: `Bearer ${token}`, ...(init.headers ?? {}) } });
  if (res.status === 204) return {};
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Drive ${res.status}: ${j.error?.message ?? "erro"}`);
  return j;
}

// BACKUP_DRIVE=0 desliga o envio (ex.: no computador, quando a VPS já manda a cópia do dia).
if (dumpOk && process.env.BACKUP_DRIVE !== "0") {
  const bundle = join(dir, `extend-${stamp}.tar.gz`);
  try {
    const key = backupKey();
    const args = ["-czf", bundle, "-C", dir, file];
    if (existsSync(storageDir)) args.push("storage");
    // Na VPS: a sessão do WhatsApp (evita ler o QR Code de novo se a VPS precisar ser refeita).
    const sessions = process.env.WAHA_SESSIONS_DIR;
    if (sessions && existsSync(sessions)) args.push("-C", dirname(sessions), basename(sessions));
    // tar do Windows (bsdtar): o do Git Bash não entende "D:\".
    const winTar = "C:\\Windows\\System32\\tar.exe";
    const tarExe = existsSync(winTar) ? winTar : "tar";
    const t = spawnSync(tarExe, args, { encoding: "utf8" });
    if (t.status !== 0) throw new Error(`tar: ${(t.stderr || t.error?.message || "").trim()}`);
    const iv = randomBytes(12);
    const c = createCipheriv("aes-256-gcm", key, iv);
    const enc = Buffer.concat([c.update(readFileSync(bundle)), c.final()]);
    const payload = Buffer.concat([MAGIC, iv, c.getAuthTag(), enc]);

    const sql = postgres(process.env.SUPABASE_DB_URL, { ssl: "require", max: 1, onnotice: () => {} });
    const token = await driveAccessToken(sql).finally(() => sql.end());
    const API = "https://www.googleapis.com/drive/v3/files";
    const FOLDER = "application/vnd.google-apps.folder";
    const q = (s) => `${API}?${new URLSearchParams({ q: s, fields: "files(id,name,createdTime)", pageSize: "1000", spaces: "drive" })}`;
    let folderId = (await drive(token, q(`mimeType='${FOLDER}' and name='${DRIVE_FOLDER}' and trashed=false and 'root' in parents`))).files?.[0]?.id;
    folderId ??= (await drive(token, `${API}?fields=id`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: DRIVE_FOLDER, mimeType: FOLDER }) })).id;

    const init = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Type": "application/octet-stream", "X-Upload-Content-Length": String(payload.length) },
      body: JSON.stringify({ name: `extend-${stamp}.tar.gz.enc`, parents: [folderId], appProperties: { extend_backup: "1" } }),
    });
    const location = init.headers.get("location");
    if (!init.ok || !location) throw new Error(`Drive recusou o envio (${init.status}).`);
    const up = await fetch(location, { method: "PUT", headers: { "Content-Type": "application/octet-stream" }, body: payload });
    if (!up.ok) throw new Error(`Drive: envio interrompido (${up.status}).`);
    log(`ok Drive "${DRIVE_FOLDER}/extend-${stamp}.tar.gz.enc" (${(payload.length / 1024 / 1024).toFixed(1)} MB)`);

    // Retenção no Drive: 30 dias de diárias; a do dia 1º de cada mês por um ano.
    const files = (await drive(token, q(`'${folderId}' in parents and appProperties has { key='extend_backup' and value='1' } and trashed=false`))).files ?? [];
    for (const f of files) {
      const age = (Date.now() - Date.parse(f.createdTime)) / 86_400_000;
      const monthly = /^extend-\d{4}-\d{2}-01_/.test(f.name);
      if (age > KEEP_DAYS && !(monthly && age < DRIVE_MONTHLY_DAYS)) {
        await drive(token, `${API}/${f.id}`, { method: "DELETE" });
        log(`apagado do Drive (antigo): ${f.name}`);
      }
    }
  } catch (e) {
    fail(`cópia no Drive: ${hide(e.message)}`);
  } finally {
    rmSync(bundle, { force: true });
  }
}

// ---------- limpeza local ----------
const limit = Date.now() - KEEP_DAYS * 86_400_000;
for (const f of readdirSync(dir)) {
  if (!/^extend-.*\.(dump|tar\.gz)(\.part)?$/.test(f)) continue;
  const p = join(dir, f);
  if (statSync(p).mtimeMs < limit) {
    unlinkSync(p);
    log(`apagado (mais de ${KEEP_DAYS} dias): ${f}`);
  }
}

await alertAdmins();
process.exit(problems.length ? 1 : 0);
