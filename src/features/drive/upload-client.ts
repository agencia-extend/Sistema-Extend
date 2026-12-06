// Envio retomável direto do navegador para o Google Drive (a sessão é aberta pelo servidor).
// https://developers.google.com/drive/api/guides/manage-uploads#resumable

export type UploadHandle = { promise: Promise<string>; abort: () => void };

/** Quanto do arquivo o Google já recebeu (bytes) ou o id, se o envio já terminou. */
function status(uploadUrl: string, size: number): Promise<{ received: number } | { id: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", uploadUrl);
    xhr.setRequestHeader("Content-Range", `bytes */${size}`);
    xhr.onload = () => {
      if (xhr.status === 200 || xhr.status === 201) return resolve({ id: JSON.parse(xhr.responseText).id });
      if (xhr.status === 308) {
        const range = xhr.getResponseHeader("Range");
        return resolve({ received: range ? Number(range.split("-")[1]) + 1 : 0 });
      }
      reject(new Error(xhr.status === 404 || xhr.status === 410 ? "expired" : "status"));
    };
    xhr.onerror = () => reject(new Error("network"));
    xhr.send();
  });
}

/** Envia o arquivo a partir de `from` (bytes); onProgress recebe o total já enviado. Resolve com o id do arquivo no Drive. */
export function sendToDrive(uploadUrl: string, file: File, from: number, onProgress: (sent: number) => void): UploadHandle {
  const xhr = new XMLHttpRequest();
  const promise = new Promise<string>((resolve, reject) => {
    xhr.open("PUT", uploadUrl);
    if (from > 0) xhr.setRequestHeader("Content-Range", `bytes ${from}-${file.size - 1}/${file.size}`);
    xhr.upload.onprogress = (e) => onProgress(from + e.loaded);
    xhr.onload = () => {
      if (xhr.status === 200 || xhr.status === 201) {
        try {
          return resolve(JSON.parse(xhr.responseText).id as string);
        } catch {
          return reject(new Error("resposta"));
        }
      }
      reject(new Error(xhr.status === 404 || xhr.status === 410 ? "expired" : `http ${xhr.status}`));
    };
    xhr.onerror = () => reject(new Error("network"));
    xhr.onabort = () => reject(new Error("abort"));
    xhr.send(from > 0 ? file.slice(from) : file);
  });
  return { promise, abort: () => xhr.abort() };
}

/** Retoma depois de queda de rede: pergunta ao Google até onde chegou e envia o resto. */
export async function resumeToDrive(uploadUrl: string, file: File, onProgress: (sent: number) => void, onHandle: (h: UploadHandle) => void): Promise<string> {
  const s = await status(uploadUrl, file.size);
  if ("id" in s) return s.id;
  onProgress(s.received);
  const h = sendToDrive(uploadUrl, file, s.received, onProgress);
  onHandle(h);
  return h.promise;
}

/** Mensagem para a tela a partir do motivo da falha do envio. */
export function uploadErrorMessage(e: unknown): string {
  const m = e instanceof Error ? e.message : "";
  if (m === "abort") return "Envio cancelado.";
  if (m === "network") return "A internet caiu durante o envio. Toque em “Continuar envio” quando voltar.";
  if (m === "expired") return "A sessão de envio expirou. Envie o arquivo de novo.";
  return "O Google Drive recusou o envio. Tente de novo.";
}
