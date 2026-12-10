import { Download, FileText, ImageOff } from "lucide-react";
import { mediaView } from "@/domain/whatsapp/media";
import type { ChatMessage } from "@/features/inbox/queries";
import { cn } from "@/lib/utils";
import { AudioPlayer } from "./audio-player";
import { PhotoViewer } from "./photo-viewer";

const LABEL = { image: "Foto", sticker: "Figurinha", audio: "Áudio", video: "Vídeo", file: "Arquivo" } as const;

/** Foto, figurinha, áudio, vídeo ou documento de uma mensagem. Sem o arquivo guardado (histórico antigo), diz onde ver. */
export function MessageMedia({ message: m }: { message: ChatMessage }) {
  const view = mediaView(m.mediaMime);
  if (!m.hasFile) {
    return (
      <p className="flex items-center gap-1.5 text-xs opacity-80">
        <ImageOff className="size-3.5 shrink-0" aria-hidden="true" />
        {LABEL[view]} antigo{view === "image" || view === "sticker" ? "a" : ""}: abra no WhatsApp para ver.
      </p>
    );
  }
  const src = `/api/whatsapp/midia/${m.id}`;
  if (view === "sticker") {
    // eslint-disable-next-line @next/next/no-img-element -- arquivo privado servido pelo próprio sistema
    return <img src={src} alt="Figurinha" width={150} height={150} loading="lazy" className="size-36 object-contain sm:size-40" />;
  }
  if (view === "image") {
    const alt = m.body ? `Foto: ${m.body.slice(0, 80)}` : "Foto enviada na conversa";
    return (
      <PhotoViewer src={src} alt={alt}>
        <button type="button" className="-mx-1 -mt-0.5 mb-1 block overflow-hidden rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none" aria-label="Abrir a foto em tela cheia">
          {/* eslint-disable-next-line @next/next/no-img-element -- arquivo privado servido pelo próprio sistema */}
          <img src={src} alt={alt} width={260} height={260} loading="lazy" className="h-auto max-h-80 w-full max-w-72 bg-muted object-cover" />
        </button>
      </PhotoViewer>
    );
  }
  if (view === "audio") return <AudioPlayer src={src} fromMe={m.fromMe} />;
  if (view === "video") return <video controls preload="metadata" src={src} width={256} className="-mx-1 -mt-0.5 mb-1 max-h-80 w-72 max-w-full rounded-lg bg-black" aria-label="Vídeo da conversa" />;
  return (
    <a href={src} download={m.mediaName ?? undefined}
      className={cn("mb-1 flex min-w-0 items-center gap-2 rounded-lg border px-2.5 py-2 text-sm hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", m.fromMe ? "bg-card/60" : "bg-muted/40")}>
      <FileText className="size-4 shrink-0" aria-hidden="true" />
      <span className="min-w-0 flex-1 truncate">{m.mediaName || "Documento"}</span>
      <Download className="size-4 shrink-0 opacity-70" aria-hidden="true" />
    </a>
  );
}
