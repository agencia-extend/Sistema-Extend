import { ExternalLink, FileVideo, FileImage, FileText } from "lucide-react";
import { formatBytes } from "@/domain/drive";
import { formatDateTime } from "@/domain/shared/dates";
import type { ClientDrive } from "@/features/drive/queries";
import { CreateFolderButton } from "./create-folder-button";

const icon = (mime: string) => (mime.startsWith("video/") ? FileVideo : mime.startsWith("image/") ? FileImage : FileText);

/** RF-ARQ-04: pasta do cliente no Drive da agência e os arquivos enviados pelo sistema. Sem Drive conectado, não aparece. */
export function ClientDriveSection({ clientId, drive }: { clientId: string; drive: ClientDrive }) {
  if (drive.state === "off") return null;
  return (
    <section aria-labelledby="drive-titulo" className="grid gap-3 rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 id="drive-titulo" className="text-base font-semibold">Google Drive da agência</h2>
          <p className="text-sm text-muted-foreground">Vídeos e artes enviados pelos cards vão para a pasta do cliente, separados por tipo e mês.</p>
        </div>
        {drive.state === "no-folder" ? (
          <CreateFolderButton clientId={clientId} label="Criar pasta no Drive" />
        ) : (
          drive.folderUrl && (
            <a href={drive.folderUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-1.5 rounded-md border px-3 text-sm font-medium hover:bg-muted">
              <ExternalLink className="size-4" aria-hidden="true" /> Abrir pasta no Drive
            </a>
          )
        )}
      </div>
      {drive.state === "no-folder" && <p className="text-sm text-muted-foreground">Este cliente ainda não tem pasta. Ela também é criada sozinha no primeiro envio pelo card.</p>}
      {drive.state === "error" && <p role="alert" className="text-sm text-danger">{drive.message}</p>}
      {drive.state === "ok" &&
        (drive.files.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhum arquivo enviado pelo sistema ainda. Use “Enviar para o Drive” no card da demanda.</p>
        ) : (
          <ul className="divide-y">
            {drive.files.map((f) => {
              const Icon = icon(f.mimeType);
              return (
                <li key={f.id} className="flex items-center gap-3 py-2">
                  <Icon className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <a href={f.webViewLink} target="_blank" rel="noreferrer" className="block truncate text-sm font-medium hover:underline">{f.name}</a>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {[f.size ? formatBytes(Number(f.size)) : null, f.createdTime ? formatDateTime(f.createdTime) : null].filter(Boolean).join(", ")}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        ))}
      <p className="text-xs text-muted-foreground">Aqui aparecem os arquivos enviados pelo sistema. O que for colocado direto no Drive aparece só ao abrir a pasta.</p>
    </section>
  );
}
