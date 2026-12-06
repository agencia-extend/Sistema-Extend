// RF-ARQ-01/02: regras puras da integração com o Google Drive da agência (sem chamadas de rede).
// Estrutura: <raiz "Sistema Extend"> / <Cliente> / <Tipo> / <AAAA-MM>.

export const DRIVE_ROOT_NAME = "Sistema Extend";
/** Limite por arquivo enviado pelo sistema (o Drive aceita mais; vídeo de cliente cabe com folga). */
export const DRIVE_MAX_BYTES = 5 * 1024 ** 3;

const KIND_FOLDER: Record<string, string> = {
  video: "Vídeos",
  gravacao: "Vídeos",
  design: "Artes",
  criativo: "Artes",
  conteudo: "Posts",
  post: "Posts",
  site: "Site",
};
export const KIND_FOLDERS = ["Vídeos", "Artes", "Posts"] as const;

/** Subpasta do tipo da demanda; o que não tem tipo próprio cai em "Outros". */
export function kindFolder(taskType: string | null | undefined): string {
  return (taskType && KIND_FOLDER[taskType]) || "Outros";
}

/** Mês da pasta (AAAA-MM) no fuso de São Paulo. */
export function monthFolder(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit" }).format(date).slice(0, 7);
}

/** Nome de pasta/arquivo aceito no Drive: sem barras nem caracteres de controle, sem espaços nas pontas, até 120. */
export function driveName(name: string, fallback = "Sem nome"): string {
  const clean = name.replace(/[\u0000-\u001f\u007f/\\]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);
  return clean || fallback;
}

/** Aspas simples e barras escapadas para a busca do Drive (q=name = '...'). */
export function driveQueryValue(v: string): string {
  return v.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

/** Arquivo aceito: vídeo, imagem, áudio, PDF e documentos comuns; nada vazio nem acima do limite. */
export function checkUpload(file: { name: string; size: number; type: string }): string | null {
  if (!file.size) return "O arquivo está vazio.";
  if (file.size > DRIVE_MAX_BYTES) return "Arquivo maior que 5 GB. Divida ou comprima antes de enviar.";
  const ok = /^(video|image|audio)\//.test(file.type)
    || ["application/pdf", "application/zip", "application/x-zip-compressed"].includes(file.type)
    || /\.(psd|ai|cdr|svg|zip|rar|prproj|aep|mov|mp4|pdf)$/i.test(file.name);
  return ok ? null : "Tipo de arquivo não aceito. Envie vídeo, imagem, áudio, PDF ou arquivo de projeto (PSD, AI, ZIP…).";
}

/** Erro da API do Drive (motivo/status) → mensagem para a tela e se a conexão precisa ser refeita. */
export function driveErrorMessage(reason: string | undefined, status?: number): { message: string; reconnect: boolean } {
  switch (reason) {
    case "invalid_grant":
    case "authError":
      return { message: "A conexão com o Google Drive expirou. Reconecte em Configurações › Integrações.", reconnect: true };
    case "insufficientPermissions":
    case "insufficient_scope":
      return { message: "A conexão com o Drive não tem a permissão de arquivos. Reconecte e marque todas as caixas.", reconnect: true };
    case "storageQuotaExceeded":
    case "quotaExceeded":
      return { message: "O Google Drive da agência está cheio. Libere espaço ou aumente o plano do Google One.", reconnect: false };
    case "accessNotConfigured":
      return { message: "A API do Google Drive não está ativada no projeto do Google Cloud.", reconnect: false };
    case "rateLimitExceeded":
    case "userRateLimitExceeded":
      return { message: "O Google Drive pediu uma pausa. Tente de novo em 1 minuto.", reconnect: false };
    case "notFound":
      return { message: "O arquivo ou a pasta não existe mais no Drive.", reconnect: false };
  }
  if (status === 401) return { message: "A conexão com o Google Drive expirou. Reconecte em Configurações › Integrações.", reconnect: true };
  if (status === 403) return { message: "O Google Drive recusou o pedido. Confira a conexão em Configurações › Integrações.", reconnect: false };
  return { message: "O Google Drive não respondeu. Tente de novo em instantes.", reconnect: false };
}

/** Tamanho legível em português (1,5 GB). */
export function formatBytes(n: number): string {
  const units = ["B", "KB", "MB", "GB"];
  let v = n;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v.toLocaleString("pt-BR", { maximumFractionDigits: i ? 1 : 0 })} ${units[i]}`;
}
