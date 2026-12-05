/**
 * Layout único dos e-mails da Extend (HTML de e-mail: tabelas e estilos inline).
 * Puro e sem imports: é usado pelo app (envio pelo Titan) e por scripts/email-templates.mjs
 * (modelos do Supabase Auth, com marcadores {{ .X }} do Go no lugar dos valores).
 * Os textos passados aqui já devem vir escapados (use `esc`) ou ser marcadores do Go.
 */

export type EmailTone = "brand" | "success" | "warning" | "danger";

export type EmailParts = {
  siteUrl: string;
  /** Linha que aparece ao lado do assunto na caixa de entrada. */
  preheader: string;
  eyebrow?: string;
  title: string;
  /** Parágrafos em HTML simples (strong, a, ol/li). */
  body: string[];
  /** O "crachá": quem é a pessoa no sistema e em que situação está o acesso. */
  pass?: { name: string; rows: [label: string, value: string][]; state: { label: string; tone: EmailTone } };
  code?: string;
  cta?: { label: string; href: string };
  /** Texto pequeno depois do botão (validade, o que fazer se não foi você). */
  note?: string;
};

const C = {
  ink: "#0E1726",
  body: "#3E4C60",
  muted: "#6B7A90",
  line: "#DCE4EE",
  page: "#EEF3F9",
  blue: "#1570C4",
  blueSoft: "#E8F2FC",
};

const TONE: Record<EmailTone, { fg: string; bg: string; bar: string }> = {
  brand: { fg: "#0F5DA6", bg: "#E8F2FC", bar: "#1D8AE6" },
  success: { fg: "#0E6B4C", bg: "#E4F5EE", bar: "#14956A" },
  warning: { fg: "#8A4B06", bg: "#FDF1DE", bar: "#F7931E" },
  danger: { fg: "#A12A1B", bg: "#FCE8E5", bar: "#D9442B" },
};

const FONT = "'Inter','Segoe UI',Helvetica,Arial,sans-serif";
const HEAD = "'Outfit','Segoe UI',Helvetica,Arial,sans-serif";

export function esc(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function pass(p: NonNullable<EmailParts["pass"]>): string {
  const t = TONE[p.state.tone];
  const rows = p.rows
    .map(
      ([label, value]) => `
                  <tr>
                    <td class="detail-label" style="padding:5px 16px 5px 0;font-size:13px;line-height:1.5;color:${C.muted};vertical-align:top;">${label}</td>
                    <td class="detail-value" style="padding:5px 0;font-size:13px;line-height:1.5;color:${C.ink};word-break:break-word;overflow-wrap:anywhere;">${value}</td>
                  </tr>`,
    )
    .join("");
  return `
          <tr>
            <td class="email-pad" style="padding:4px 36px 8px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${C.line};border-radius:12px;border-collapse:separate;">
                <tr>
                  <td width="6" style="width:6px;background:${t.bar};border-radius:12px 0 0 12px;font-size:0;line-height:0;">&nbsp;</td>
                  <td style="padding:22px 20px;background:#F8FAFD;border-radius:0 12px 12px 0;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="font-family:${HEAD};font-size:20px;font-weight:600;line-height:1.35;color:${C.ink};padding-bottom:10px;word-break:break-word;">${p.name}</td>
                      </tr>
                      <tr>
                        <td>
                          <span style="display:inline-block;padding:4px 10px;border-radius:6px;background:${t.bg};color:${t.fg};font-size:12px;font-weight:600;line-height:1.5;">${p.state.label}</span>
                        </td>
                      </tr>
                    </table>
                    <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:8px;">${rows}
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>`;
}

export function renderEmail(e: EmailParts): string {
  const site = e.siteUrl.replace(/\/$/, "");
  const host = site.replace(/^https?:\/\//, "");
  const paragraphs = e.body
    .map((p) => (/^<(ol|ul)\b/.test(p) ? p : `<p style="margin:0 0 16px;font-size:15px;line-height:1.75;color:${C.body};">${p}</p>`))
    .join("\n              ");
  const code = e.code
    ? `
          <tr>
            <td class="email-pad" style="padding:4px 36px 12px;">
              <div style="display:inline-block;padding:14px 22px;border-radius:12px;background:${C.blueSoft};font-family:${HEAD};font-size:30px;font-weight:600;letter-spacing:6px;color:${C.ink};">${e.code}</div>
            </td>
          </tr>`
    : "";
  const cta = e.cta
    ? `
          <tr>
            <td class="email-pad" style="padding:24px 36px 4px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
                <td align="center" bgcolor="${C.blue}" style="border-radius:10px;background:${C.blue};mso-padding-alt:16px 24px;">
                  <a href="${e.cta.href}" style="display:block;padding:16px 24px;font-family:${FONT};font-size:15px;font-weight:600;line-height:1.4;color:#ffffff;text-decoration:none;border-radius:10px;">${e.cta.label}</a>
                </td>
              </tr></table>
            </td>
          </tr>`
    : "";
  const note = e.note
    ? `
          <tr>
            <td class="email-pad" style="padding:20px 36px 0;font-size:13px;line-height:1.65;color:${C.muted};">${e.note}</td>
          </tr>`
    : "";
  const fallback = e.cta
    ? `
          <tr>
            <td class="email-pad" style="padding:16px 36px 0;font-size:12px;line-height:1.6;color:${C.muted};">
              Se o botão não abrir, copie este endereço no navegador:<br>
              <a href="${e.cta.href}" style="color:${C.blue};word-break:break-all;">${e.cta.href}</a>
            </td>
          </tr>`
    : "";

  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light only">
  <meta name="supported-color-schemes" content="light">
  <title>${e.title}</title>
  <style>
    @media only screen and (max-width:480px) {
      .email-outer { padding:16px 8px !important; }
      .email-pad { padding-left:22px !important; padding-right:22px !important; }
      .email-title { font-size:28px !important; }
      .detail-label, .detail-value { display:block !important; width:auto !important; }
      .detail-label { padding:10px 0 0 !important; font-size:12px !important; }
      .detail-value { padding:2px 0 0 !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background:${C.page};font-family:${FONT};color:${C.ink};-webkit-text-size-adjust:100%;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${e.preheader}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
  <table role="presentation" class="email-outer" width="100%" cellpadding="0" cellspacing="0" style="background:${C.page};padding:40px 12px;">
    <tr>
      <td align="center">
        <!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0"><tr><td><![endif]-->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;table-layout:fixed;background:#ffffff;border:1px solid ${C.line};border-radius:16px;border-collapse:separate;overflow:hidden;">
          <tr>
            <td class="email-pad" style="padding:30px 36px;background:#F8FAFD;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
                <td><a href="${site}" style="text-decoration:none;"><img src="${site}/brand/logo.png" width="150" alt="Agência Extend" style="display:block;width:150px;height:auto;border:0;font-family:${HEAD};font-size:20px;font-weight:600;color:${C.blue};"></a></td>
                <td align="right" style="font-size:10px;line-height:1.6;font-weight:700;letter-spacing:2px;color:${C.muted};">HUB<br>EXTEND</td>
              </tr></table>
            </td>
          </tr>
          <tr><td style="height:3px;background:#F7931E;background-image:linear-gradient(90deg,#FFB800,#F7931E);font-size:0;line-height:0;">&nbsp;</td></tr>
          <tr>
            <td class="email-pad" style="padding:34px 36px 6px;">
              <p style="margin:0 0 12px;font-size:11px;font-weight:700;line-height:1.5;letter-spacing:1.8px;color:${C.blue};">${e.eyebrow ?? "AGÊNCIA EXTEND · HUB"}</p>
              <h1 class="email-title" style="margin:0 0 24px;font-family:${HEAD};font-size:32px;font-weight:600;line-height:1.2;letter-spacing:-0.6px;color:${C.ink};">${e.title}</h1>
              ${paragraphs}
            </td>
          </tr>${e.pass ? pass(e.pass) : ""}${code}${cta}${note}${fallback}
          <tr>
            <td class="email-pad" style="padding:28px 36px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${C.line};">
                <tr>
                  <td style="padding-top:18px;font-size:12px;line-height:1.6;color:${C.muted};">
                    <strong style="color:${C.ink};">Agência Extend</strong> · Pessoas, projetos e resultados.<br>
                    <a href="${site}" style="color:${C.muted};">${host}</a> &nbsp;|&nbsp; <a href="${site}/privacidade" style="color:${C.muted};">Política de Privacidade</a><br>
                    Esta mensagem está relacionada ao seu acesso ao Hub da Extend.
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
        <!--[if mso]></td></tr></table><![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/** Versão em texto puro (melhora a entrega e serve leitores de e-mail sem HTML). */
export function renderText(e: EmailParts): string {
  const strip = (s: string) =>
    s
      .replace(/<li[^>]*>/g, "- ")
      .replace(/<\/(li|p|ol)>/g, "\n")
      .replace(/<br\s*\/?>/g, "\n")
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  const parts = [strip(e.title), ...e.body.map(strip)];
  if (e.pass) parts.push([strip(e.pass.name) + ` (${strip(e.pass.state.label)})`, ...e.pass.rows.map(([l, v]) => `${strip(l)}: ${strip(v)}`)].join("\n"));
  if (e.code) parts.push(`Código: ${strip(e.code)}`);
  if (e.cta) parts.push(`${strip(e.cta.label)}: ${e.cta.href}`);
  if (e.note) parts.push(strip(e.note));
  parts.push(`Agência Extend · ${e.siteUrl}`);
  return parts.join("\n\n");
}
