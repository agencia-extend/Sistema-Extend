"use client";

import { useRef, useState } from "react";
import { ImagePlus, Smile, Sticker } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { EMOJI_GROUPS } from "./emoji-data";

type Tab = "emoji" | "figurinha";

/**
 * Painel de emoji e figurinha (como o do WhatsApp). O emoji entra no texto onde está o cursor; a figurinha sai na
 * hora. "Criar figurinha" transforma uma imagem do computador ou do celular.
 */
export function ExpressionPanel({ stickers, disabled, onEmoji, onSticker, onCreateSticker }: {
  stickers: { id: string }[];
  disabled?: boolean;
  onEmoji: (emoji: string) => void;
  onSticker: (messageId: string) => void;
  onCreateSticker: (file: File) => void;
}) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("emoji");
  const input = useRef<HTMLInputElement>(null);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="ghost" size="icon" disabled={disabled} aria-label="Emoji e figurinha">
          <Smile aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent side="top" align="start" sideOffset={8} collisionPadding={8}
        className="flex h-[min(22rem,50dvh)] w-[min(22rem,calc(100vw-1rem))] flex-col gap-0 overflow-hidden p-0">
        <div role="tablist" aria-label="Tipo" className="grid shrink-0 grid-cols-2 border-b">
          {([["emoji", "Emojis", Smile], ["figurinha", "Figurinhas", Sticker]] as const).map(([key, label, Icon]) => (
            <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)}
              className={cn("flex items-center justify-center gap-1.5 border-b-2 py-2.5 text-sm font-medium focus-visible:bg-muted focus-visible:outline-none",
                tab === key ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}>
              <Icon className="size-4" aria-hidden="true" /> {label}
            </button>
          ))}
        </div>

        {tab === "emoji" ? (
          <div role="tabpanel" aria-label="Emojis" className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
            {EMOJI_GROUPS.map((g) => (
              <section key={g.label} aria-label={g.label} className="mb-2">
                <h3 className="px-1 pb-1 text-xs font-medium text-muted-foreground">{g.label}</h3>
                <div className="grid grid-cols-8 gap-0.5">
                  {g.emojis.map((e, i) => (
                    <button key={`${e}-${i}`} type="button" onClick={() => onEmoji(e)} aria-label={`Inserir ${e}`}
                      className="grid aspect-square place-items-center rounded-md text-2xl leading-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                      {e}
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div role="tabpanel" aria-label="Figurinhas" className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
            <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} aria-hidden="true"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) {
                  setOpen(false);
                  onCreateSticker(f);
                }
              }} />
            <div className="grid grid-cols-4 gap-1">
              <button type="button" onClick={() => input.current?.click()}
                className="grid aspect-square place-items-center content-center gap-1 rounded-lg border border-dashed text-xs text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                <ImagePlus className="size-5" aria-hidden="true" />
                Criar
              </button>
              {stickers.map((s) => (
                <button key={s.id} type="button" onClick={() => { setOpen(false); onSticker(s.id); }} aria-label="Enviar esta figurinha"
                  className="grid aspect-square place-items-center rounded-lg p-1 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                  {/* eslint-disable-next-line @next/next/no-img-element -- arquivo privado servido pelo próprio sistema */}
                  <img src={`/api/whatsapp/midia/${s.id}`} alt="" width={72} height={72} loading="lazy" className="size-full object-contain" />
                </button>
              ))}
            </div>
            {stickers.length === 0 && (
              <p className="px-2 py-4 text-center text-sm text-muted-foreground">
                As figurinhas que chegam nas conversas aparecem aqui. Toque em Criar para fazer uma a partir de uma imagem.
              </p>
            )}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
