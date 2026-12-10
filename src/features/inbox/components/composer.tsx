"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { FileText, LoaderCircle, SendHorizontal, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { checkOutgoingMedia, extensionOf } from "@/domain/whatsapp/media";
import { fillQuickReply, matchQuickReplies, shortcutQuery } from "@/domain/inbox";
import type { QuickReply } from "@/features/inbox/queries";
import { cn } from "@/lib/utils";
import { markConversationRead, replyConversation } from "@/features/inbox/actions";
import { replySchema } from "@/features/inbox/schemas";
import { AttachButton, AudioRecorder } from "./composer-tools";
import { ExpressionPanel } from "./expression-panel";
import { createAndSendSticker, resendSticker, sendFile } from "./media-send";
import { QuickReplyList } from "./quick-reply-list";

const kb = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

/**
 * Caixa de resposta no jeito do WhatsApp: emoji e figurinha, clipe, texto e microfone. Enter envia, Shift+Enter quebra
 * a linha. Colar (Ctrl+V) ou arrastar uma imagem anexa; o texto vira a legenda. "/" abre as respostas rápidas.
 * Abre marcando a conversa como lida.
 */
export function Composer({ conversationId, unread, disabledReason, quickReplies = [], contactName = "", stickers = [] }: {
  conversationId: string; unread: number; disabledReason: string | null; quickReplies?: QuickReply[]; contactName?: string; stickers?: { id: string }[];
}) {
  const [text, setText] = useState("");
  const [file, setFileState] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  // Miniatura da foto anexada: criada ao escolher e liberada ao trocar ou tirar o anexo.
  const setFile = (f: File | null) => {
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return f && f.type.startsWith("image/") ? URL.createObjectURL(f) : null;
    });
    setFileState(f);
  };
  const [recording, setRecording] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, run] = useTransition();
  const ref = useRef<HTMLTextAreaElement>(null);
  const [active, setActive] = useState(0);
  const [closed, setClosed] = useState(false);
  const query = shortcutQuery(text);
  const matches = query !== null && !closed ? matchQuickReplies(quickReplies, query) : [];
  const pickReply = (r: QuickReply) => {
    setText(fillQuickReply(r.body, contactName));
    setActive(0);
    ref.current?.focus();
  };

  useEffect(() => {
    if (unread > 0) void markConversationRead({ id: conversationId });
  }, [conversationId, unread]);

  const pick = (f: File) => {
    const check = checkOutgoingMedia({ mime: f.type || "application/octet-stream", size: f.size });
    if (!check.ok) return setError(check.message);
    setError(null);
    setFile(f);
    ref.current?.focus();
  };

  // Arrastar um arquivo para qualquer lugar da tela, com a conversa aberta, anexa.
  const pickRef = useRef(pick);
  useEffect(() => {
    pickRef.current = pick;
  });
  useEffect(() => {
    if (disabledReason) return;
    let depth = 0;
    const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer?.types ?? []).includes("Files");
    const enter = (e: DragEvent) => { if (hasFiles(e)) { depth++; setDragging(true); } };
    const leave = (e: DragEvent) => { if (hasFiles(e) && --depth <= 0) { depth = 0; setDragging(false); } };
    const over = (e: DragEvent) => { if (hasFiles(e)) e.preventDefault(); };
    const drop = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth = 0;
      setDragging(false);
      const f = e.dataTransfer?.files?.[0];
      if (f) pickRef.current(f);
    };
    window.addEventListener("dragenter", enter);
    window.addEventListener("dragleave", leave);
    window.addEventListener("dragover", over);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragenter", enter);
      window.removeEventListener("dragleave", leave);
      window.removeEventListener("dragover", over);
      window.removeEventListener("drop", drop);
    };
  }, [disabledReason]);

  const send = () => {
    if (file) {
      const caption = text.trim();
      if (caption.length > 1024) return setError("Legenda de até 1.024 caracteres.");
      setError(null);
      return run(async () => {
        const problem = await sendFile(conversationId, file, file.name, caption);
        if (problem) return void setError(problem);
        setFile(null);
        setText("");
        ref.current?.focus();
      });
    }
    const parsed = replySchema.safeParse({ id: conversationId, text });
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Confira a mensagem.");
    setError(null);
    run(async () => {
      const res = await replyConversation(parsed.data);
      if (!res.ok) return void setError(res.message);
      setText("");
      ref.current?.focus();
    });
  };

  const insertEmoji = (emoji: string) => {
    const el = ref.current;
    const start = el?.selectionStart ?? text.length;
    const end = el?.selectionEnd ?? text.length;
    setText(text.slice(0, start) + emoji + text.slice(end));
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + emoji.length, start + emoji.length);
    });
  };

  const sticker = (job: () => Promise<string | null>) => {
    setError(null);
    run(async () => {
      const problem = await job();
      if (problem) setError(problem);
    });
  };

  const recorded = (blob: Blob, mime: string) => {
    setError(null);
    run(async () => {
      const problem = await sendFile(conversationId, blob, `audio.${extensionOf(mime)}`, "");
      if (problem) setError(problem);
    });
  };

  if (disabledReason) return <p role="status" className="border-t bg-muted/40 px-4 py-3 text-sm text-muted-foreground">{disabledReason}</p>;
  const empty = !file && !text.trim();
  return (
    <div className="relative grid gap-1.5 border-t bg-card px-2 py-2 sm:px-3">
      {dragging && (
        <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center bg-primary/10 p-6 backdrop-blur-[1px]" aria-hidden="true">
          <div className="grid justify-items-center gap-2 rounded-2xl border-2 border-dashed border-primary bg-card px-8 py-6 text-center shadow-lg">
            <Upload className="size-8 text-primary" />
            <p className="font-medium">Solte para anexar</p>
          </div>
        </div>
      )}
      {matches.length > 0 && (
        <QuickReplyList matches={matches} active={active} onPick={pickReply} onHover={setActive} />
      )}
      {error && <p role="alert" className="px-1 text-sm text-danger">{error}</p>}
      {file && (
        <div className="flex min-w-0 items-center gap-2 rounded-lg border bg-muted/40 p-1.5 pl-2 text-sm">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element -- miniatura local do arquivo escolhido
            <img src={preview} alt="" className="size-12 shrink-0 rounded-md object-cover" />
          ) : (
            <FileText className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          )}
          <span className="min-w-0 flex-1 truncate" title={file.name}>{file.name}</span>
          <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{kb(file.size)}</span>
          <Button type="button" variant="ghost" size="icon" aria-label={`Tirar o anexo ${file.name}`} disabled={pending} onClick={() => setFile(null)}>
            <X aria-hidden="true" />
          </Button>
        </div>
      )}
      <div className="flex items-end gap-0.5">
        {!recording && (
          <ExpressionPanel
            stickers={stickers}
            disabled={pending}
            onEmoji={insertEmoji}
            onSticker={(messageId) => sticker(() => resendSticker(conversationId, messageId))}
            onCreateSticker={(f) => sticker(() => createAndSendSticker(conversationId, f))}
          />
        )}
        {!recording && <AttachButton disabled={pending} onPick={pick} />}
        {!recording && (
          <Textarea
            ref={ref}
            rows={1}
            maxLength={4096}
            name="mensagem"
            autoComplete="off"
            aria-label={file ? "Legenda do arquivo" : "Mensagem"}
            placeholder={file ? "Legenda (opcional)…" : quickReplies.length ? "Mensagem ou /atalho…" : "Mensagem…"}
            className="field-sizing-content mx-1 max-h-40 min-h-10 flex-1 resize-none rounded-3xl bg-muted/50 px-4 py-2.5"
            value={text}
            onChange={(e) => { setText(e.target.value); setClosed(false); setActive(0); }}
            onPaste={(e) => {
              const f = e.clipboardData.files?.[0];
              if (f) {
                e.preventDefault();
                pick(f);
              }
            }}
            role={matches.length ? "combobox" : undefined}
            aria-expanded={matches.length ? true : undefined}
            aria-controls={matches.length ? "respostas-rapidas" : undefined}
            aria-activedescendant={matches.length ? `rr-${matches[active]?.id}` : undefined}
            onKeyDown={(e) => {
              if (matches.length) {
                if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                  e.preventDefault();
                  setActive((i) => (i + (e.key === "ArrowDown" ? 1 : matches.length - 1)) % matches.length);
                  return;
                }
                if ((e.key === "Enter" || e.key === "Tab") && !e.shiftKey) {
                  e.preventDefault();
                  pickReply(matches[active] ?? matches[0]);
                  return;
                }
                if (e.key === "Escape") {
                  e.preventDefault();
                  setClosed(true);
                  return;
                }
              }
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send();
              }
            }}
          />
        )}
        {empty && !pending ? <AudioRecorder disabled={pending} onRecorded={recorded} onRecording={setRecording} /> : null}
        {!recording && !empty ? (
          <Button onClick={send} disabled={pending} size="icon" className="size-10 shrink-0 rounded-full" aria-label={file ? "Enviar arquivo" : "Enviar"}>
            {pending ? <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <SendHorizontal aria-hidden="true" />}
          </Button>
        ) : null}
        {pending && empty && (
          <span className={cn("grid size-10 shrink-0 place-items-center")} role="status" aria-label="Enviando…">
            <LoaderCircle className="size-5 animate-spin text-muted-foreground motion-reduce:animate-none" aria-hidden="true" />
          </span>
        )}
      </div>
    </div>
  );
}
