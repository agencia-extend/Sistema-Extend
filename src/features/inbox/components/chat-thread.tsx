import { Check, CheckCheck, CircleAlert } from "lucide-react";
import { clockTime, dayKey, dayLabel } from "@/domain/inbox";
import { mediaView } from "@/domain/whatsapp/media";
import type { ChatMessage } from "@/features/inbox/queries";
import { cn } from "@/lib/utils";
import { MessageMedia } from "./message-media";

const ACK_LABEL = { enviada: "Enviada", entregue: "Entregue", lida: "Lida", erro: "Não enviada" } as const;

function Ack({ ack }: { ack: ChatMessage["ack"] }) {
  if (!ack) return null;
  const Icon = ack === "erro" ? CircleAlert : ack === "enviada" ? Check : CheckCheck;
  return <Icon className={cn("size-3.5", ack === "lida" && "text-info", ack === "erro" && "text-danger")} aria-label={ACK_LABEL[ack]} />;
}

/** Fundo da conversa: pontos discretos no azul da Extend, para separar a conversa do resto da tela. */
const WALLPAPER =
  "bg-muted/60 bg-[radial-gradient(color-mix(in_oklab,var(--primary)_16%,transparent)_1px,transparent_1.5px)] bg-[length:18px_18px]";

/**
 * Mensagens da conversa com separador de dia, no jeito do WhatsApp: balão com "rabinho" na primeira mensagem de cada
 * sequência, figurinha solta (sem balão), foto em tela cheia. A coluna é invertida (column-reverse): a tela abre na
 * mensagem mais nova e continua nela quando chega outra, sem script.
 */
export function ChatThread({ messages, group, now }: { messages: ChatMessage[]; group: boolean; now: Date }) {
  const items: ({ type: "day"; key: string; label: string } | { type: "msg"; m: ChatMessage; first: boolean })[] = [];
  let lastDay = "";
  let lastAuthor: string | null = null;
  for (const m of messages) {
    const day = dayKey(m.sentAt);
    if (day !== lastDay) {
      items.push({ type: "day", key: day, label: dayLabel(m.sentAt, now) });
      lastDay = day;
      lastAuthor = null;
    }
    const author = m.fromMe ? "__eu" : (m.authorName ?? "__contato");
    items.push({ type: "msg", m, first: author !== lastAuthor });
    lastAuthor = author;
  }
  return (
    <div role="region" aria-label="Mensagens da conversa" tabIndex={0}
      className={cn("flex min-h-0 flex-1 flex-col-reverse overflow-y-auto overscroll-contain focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset", WALLPAPER)}>
      <ol aria-label="Mensagens" className="mx-auto flex w-full max-w-4xl flex-col gap-0.5 px-3 py-4 sm:px-8">
        {items.length === 0 && <li className="mx-auto rounded-lg bg-card px-3 py-2 text-center text-sm text-muted-foreground shadow-xs">Nenhuma mensagem guardada nesta conversa.</li>}
        {items.map((it) => {
          if (it.type === "day") {
            return (
              <li key={`d-${it.key}`} className="sticky top-2 z-10 mx-auto my-2 rounded-md bg-card/95 px-2.5 py-1 text-xs font-medium text-muted-foreground shadow-xs" suppressHydrationWarning>
                {it.label}
              </li>
            );
          }
          const m = it.m;
          const sticker = m.kind === "media" && m.hasFile && mediaView(m.mediaMime) === "sticker";
          const author = it.first && (m.fromMe ? m.authorName : group && m.authorName);
          const time = (
            <span className="flex items-center justify-end gap-1 text-[11px] text-muted-foreground tabular-nums" suppressHydrationWarning>
              {clockTime(m.sentAt)}{m.fromMe && <Ack ack={m.ack} />}
            </span>
          );
          if (sticker) {
            return (
              <li key={m.id} className={cn("flex flex-col", m.fromMe ? "items-end" : "items-start", it.first && "mt-2")}>
                {author && <p className={cn("mb-0.5 px-1 text-xs font-semibold", m.fromMe ? "text-accent-foreground" : "text-primary")}>{author}</p>}
                <MessageMedia message={m} />
                <span className="-mt-1 rounded-full bg-card/90 px-1.5 py-0.5 shadow-xs">{time}</span>
              </li>
            );
          }
          return (
            <li key={m.id} className={cn("flex", m.fromMe ? "justify-end" : "justify-start", it.first && "mt-2")}>
              <div className={cn("relative max-w-[85%] rounded-xl px-2.5 pt-1.5 pb-1 text-sm shadow-xs sm:max-w-[70%] lg:max-w-[60%]",
                m.fromMe ? "bg-accent text-foreground" : "bg-card", it.first && (m.fromMe ? "rounded-tr-none" : "rounded-tl-none"))}>
                {it.first && (
                  <span aria-hidden="true" className={cn("absolute top-0 h-2.5 w-2",
                    m.fromMe ? "-right-2 bg-accent [clip-path:polygon(0_0,100%_0,0_100%)]" : "-left-2 bg-card [clip-path:polygon(0_0,100%_0,100%_100%)]")} />
                )}
                {author && <p className={cn("mb-0.5 text-xs font-semibold", m.fromMe ? "text-accent-foreground" : "text-primary")}>{author}</p>}
                {m.kind === "media" && <MessageMedia message={m} />}
                {m.body && <p className="wrap-break-word whitespace-pre-wrap">{m.body}</p>}
                <p className="mt-0.5">{time}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
