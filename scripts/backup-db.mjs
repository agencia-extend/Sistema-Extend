// Backup diário do banco (Supabase gratuito não guarda backups restauráveis; decisão "um banco só", docs/06).
//   node scripts/backup-db.mjs            → grava <pasta>/extend-AAAA-MM-DD_HHMM.dump e apaga os com mais de 30 dias
// Pasta: BACKUP_DIR em .env.local ou D:\MEU SERVIDOR\Backups\extend. Usa o pg_dump da imagem postgres:17 no Docker.
// Formato custom (-Fc, comprimido): restaurar com pg_restore. Não inclui os arquivos do Storage (PDFs, mídias).
import { spawnSync } from "node:child_process";
import { appendFileSync, mkdirSync, readdirSync, statSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { loadEnv } from "./env.mjs";

loadEnv();
const url = process.env.SUPABASE_DB_URL;
const dir = process.env.BACKUP_DIR || "D:\\MEU SERVIDOR\\Backups\\extend";
const KEEP_DAYS = 30;
const IMAGE = "postgres:17.6-alpine";

mkdirSync(dir, { recursive: true });
const log = (m) => {
  const line = `${new Date().toISOString()} ${m}`;
  console.log(line);
  appendFileSync(join(dir, "backup.log"), line + "\n");
};

if (!url) {
  log("ERRO: SUPABASE_DB_URL não está em .env.local.");
  process.exit(1);
}

// Docker pode estar subindo (logo depois de ligar o computador): espera até 3 minutos.
for (let i = 0; ; i++) {
  if (spawnSync("docker", ["info"], { stdio: "ignore" }).status === 0) break;
  if (i >= 36) {
    log("ERRO: o Docker não está rodando. Abra o Docker Desktop.");
    process.exit(1);
  }
  await new Promise((r) => setTimeout(r, 5000));
}

const stamp = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" })
  .format(new Date()).replace(" ", "_").replace(":", "");
const file = `extend-${stamp}.dump`;

// A senha vai por variável de ambiente para o contêiner (não aparece na linha de comando).
const r = spawnSync(
  "docker",
  ["run", "--rm", "-e", "PGURL", "-v", `${dir}:/backup`, IMAGE,
    "sh", "-c", `pg_dump "$PGURL" -Fc --no-owner --no-privileges -f /backup/${file}.part && mv /backup/${file}.part /backup/${file}`],
  { env: { ...process.env, PGURL: url }, encoding: "utf8" },
);
if (r.status !== 0) {
  log(`ERRO no pg_dump: ${(r.stderr || r.error?.message || "").trim().split("\n").slice(-3).join(" | ").replace(/postgres(ql)?:\/\/[^\s"]+/g, "<banco>")}`);
  process.exit(1);
}
const size = statSync(join(dir, file)).size;
if (size < 1024 * 1024) {
  log(`ERRO: backup pequeno demais (${size} bytes), confira ${file}.`);
  process.exit(1);
}
log(`ok ${file} (${(size / 1024 / 1024).toFixed(1)} MB)`);

const limit = Date.now() - KEEP_DAYS * 86_400_000;
for (const f of readdirSync(dir)) {
  if (!/^extend-.*\.dump(\.part)?$/.test(f)) continue;
  const p = join(dir, f);
  if (statSync(p).mtimeMs < limit) {
    unlinkSync(p);
    log(`apagado (mais de ${KEEP_DAYS} dias): ${f}`);
  }
}
