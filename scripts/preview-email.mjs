// Prévia local com dados de demonstração; não envia e-mails nem cria contas.
// Uso: node scripts/preview-email.mjs
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import { authTemplates } from "./email-templates.mjs";

const site = "https://hub.agenciaextend.com.br";
const dir = "test-results/email-preview";
await mkdir(dir, { recursive: true });

function preview(portal = false) {
  return authTemplates(site).invite.html
    .replace(/{{ if \.Data\.portal_client }}([\s\S]*?){{ else }}([\s\S]*?){{ end }}/g, (_, client, team) => portal ? client : team)
    .replace(/{{ if \.Data\.full_name }}([\s\S]*?)(?:{{ else }}[\s\S]*?)?{{ end }}/g, "$1")
    .replace(/{{ if \.Data\.inviter_name }}([\s\S]*?){{ else }}[\s\S]*?{{ end }}/g, "$1")
    .replaceAll("{{ .Data.full_name }}", "Mariana Souza")
    .replaceAll("{{ .Data.inviter_name }}", "Henrique")
    .replaceAll("{{ .Data.role_name }}", portal ? "Área do cliente de Empresa Exemplo" : "Coordenação de conteúdo")
    .replaceAll("{{ .Email }}", "mariana@example.com")
    .replaceAll("{{ .Data.expires_label }}", "07/12/2026 às 18:00")
    .replaceAll("{{ .Data.invite_url }}", `${site}/convite/exemplo-sem-validade`);
}

const logo = await readFile("public/brand/logo.png");
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.route("**/*", async (route) => {
    if (route.request().url() === `${site}/brand/logo.png`) {
      await route.fulfill({ contentType: "image/png", body: logo });
    } else {
      await route.abort();
    }
  });
  for (const [name, portal] of [["convite-equipe", false], ["convite-cliente", true]]) {
    const html = preview(portal);
    if (html.includes("{{")) throw new Error("Prévia contém marcador não resolvido.");
    await writeFile(`${dir}/${name}.html`, html, "utf8");
    for (const width of [800, 375, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await page.setContent(html, { waitUntil: "networkidle" });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      if (overflow) throw new Error(`${name}: conteúdo excede a largura de ${width}px.`);
      const cta = page.getByRole("link", { name: "Criar senha e acessar", exact: true });
      if (await cta.count() !== 1) throw new Error("Botão de aceite ausente ou duplicado.");
      await page.screenshot({ path: `${dir}/${name}-${width}.png`, fullPage: true });
    }
  }
  console.log(`Prévias de equipe e cliente verificadas em 800, 375 e 320 px: ${dir}`);
} finally {
  await browser.close();
}
