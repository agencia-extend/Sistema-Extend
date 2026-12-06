"use client";

import { useEffect, useRef, useState } from "react";
import { CloudUpload, LoaderCircle, RotateCw, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { checkUpload, formatBytes } from "@/domain/drive";
import { finishDriveUpload, startDriveUpload } from "@/features/drive/actions";
import { resumeToDrive, sendToDrive, uploadErrorMessage, type UploadHandle } from "@/features/drive/upload-client";

type Item = {
  key: string;
  file: File;
  uploadUrl?: string;
  sent: number;
  phase: "preparando" | "enviando" | "finalizando" | "erro";
  error?: string;
  /** Queda de rede: dá para continuar de onde parou. */
  resumable?: boolean;
};

/** RF-ARQ-02: envia vídeos e artes do card direto para a pasta do cliente no Drive da agência. */
export function DriveUpload({ taskId, disabledReason }: { taskId: string; disabledReason?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const handles = useRef(new Map<string, UploadHandle>());
  const [items, setItems] = useState<Item[]>([]);
  const busy = items.some((i) => i.phase !== "erro");

  // Aviso antes de sair da página no meio de um envio.
  useEffect(() => {
    if (!busy) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [busy]);

  const patch = (key: string, p: Partial<Item>) => setItems((xs) => xs.map((x) => (x.key === key ? { ...x, ...p } : x)));
  const drop = (key: string) => setItems((xs) => xs.filter((x) => x.key !== key));

  async function finish(item: Item, fileId: string) {
    patch(item.key, { phase: "finalizando", sent: item.file.size });
    const res = await finishDriveUpload({ taskId, fileId });
    if (!res.ok) return patch(item.key, { phase: "erro", error: res.message, resumable: false });
    toast.success(res.message ?? "Arquivo enviado para o Drive.");
    drop(item.key);
  }

  async function run(item: Item, resume = false) {
    const onProgress = (sent: number) => patch(item.key, { sent, phase: "enviando" });
    try {
      let url = item.uploadUrl;
      if (!url) {
        const res = await startDriveUpload({ taskId, name: item.file.name, mimeType: item.file.type, size: item.file.size });
        if (!res.ok) return patch(item.key, { phase: "erro", error: res.message, resumable: false });
        url = (res.data as { uploadUrl: string }).uploadUrl;
        patch(item.key, { uploadUrl: url, phase: "enviando" });
      }
      let fileId: string;
      if (resume) {
        fileId = await resumeToDrive(url, item.file, onProgress, (h) => handles.current.set(item.key, h));
      } else {
        const h = sendToDrive(url, item.file, 0, onProgress);
        handles.current.set(item.key, h);
        fileId = await h.promise;
      }
      await finish({ ...item, uploadUrl: url }, fileId);
    } catch (e) {
      const message = uploadErrorMessage(e);
      if (message === "Envio cancelado.") return drop(item.key);
      patch(item.key, { phase: "erro", error: message, resumable: (e as Error).message === "network" });
    } finally {
      handles.current.delete(item.key);
    }
  }

  async function pick(files: File[]) {
    const fresh: Item[] = [];
    for (const file of files) {
      const problem = checkUpload({ name: file.name, size: file.size, type: file.type });
      if (problem) toast.error(`${file.name}: ${problem}`);
      else fresh.push({ key: `${Date.now()}-${Math.random()}`, file, sent: 0, phase: "preparando" });
    }
    setItems((xs) => [...xs, ...fresh]);
    for (const item of fresh) await run(item);
  }

  return (
    <div className="grid gap-2">
      <input
        ref={input}
        type="file"
        hidden
        multiple
        aria-label="Escolher arquivos para enviar ao Drive"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          void pick(files);
        }}
      />
      <Button variant="outline" size="sm" className="w-fit" disabled={Boolean(disabledReason)} title={disabledReason} onClick={() => input.current?.click()}>
        <CloudUpload aria-hidden="true" /> Enviar para o Drive
      </Button>
      {disabledReason && <p className="text-xs text-muted-foreground">{disabledReason}</p>}
      {items.length > 0 && (
        <ul className="grid gap-2" aria-label="Envios para o Drive">
          {items.map((i) => {
            const pct = i.file.size ? Math.min(100, Math.round((i.sent / i.file.size) * 100)) : 0;
            return (
              <li key={i.key} className="grid gap-1.5 rounded-xl border bg-card p-2.5">
                <div className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate text-sm">{i.file.name}</span>
                  <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                    {i.phase === "preparando" ? "Preparando…" : i.phase === "finalizando" ? "Finalizando…" : i.phase === "erro" ? "" : `${pct}% de ${formatBytes(i.file.size)}`}
                  </span>
                  {i.phase === "enviando" && (
                    <Button variant="ghost" size="icon" className="size-8" aria-label={`Cancelar envio de ${i.file.name}`} onClick={() => handles.current.get(i.key)?.abort()}>
                      <X />
                    </Button>
                  )}
                  {(i.phase === "preparando" || i.phase === "finalizando") && <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
                </div>
                {i.phase !== "erro" ? (
                  <div role="progressbar" aria-label={`Envio de ${i.file.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className="h-full bg-primary transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${pct}%` }} />
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <p role="alert" className="min-w-0 flex-1 text-sm text-danger">{i.error}</p>
                    {i.resumable && (
                      <Button size="sm" variant="outline" onClick={() => { patch(i.key, { phase: "enviando", error: undefined }); void run(i, true); }}>
                        <RotateCw aria-hidden="true" /> Continuar envio
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => drop(i.key)}>Fechar</Button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
