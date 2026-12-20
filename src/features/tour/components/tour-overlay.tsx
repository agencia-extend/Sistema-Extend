"use client";

import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { TourStep } from "../types";

const PAD = 6;

type Box = { top: number; left: number; width: number; height: number };

/** Área destacada: o elemento com folga, cortado na tela. Alvo maior que 30% da tela vira só a parte de cima. */
function boxOf(el: HTMLElement | null): Box | null {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  const vh = window.innerHeight;
  const top = Math.max(r.top - PAD, 4);
  // Alvo grande (lista, página inteira): destaca só o começo, para sobrar lugar para o balão.
  const bottom = Math.min(r.bottom + PAD, top + vh * 0.3, vh - 4);
  return { top, left: Math.max(r.left - PAD, 4), width: Math.min(r.width + PAD * 2, window.innerWidth - 8), height: Math.max(bottom - top, 24) };
}

function sameBox(a: Box | null, b: Box | null) {
  return a === b || (!!a && !!b && a.top === b.top && a.left === b.left && a.width === b.width && a.height === b.height);
}

export function TourOverlay({
  tourName,
  step,
  target,
  index,
  total,
  onIndex,
  onClose,
}: {
  tourName: string;
  step: TourStep;
  /** Elemento do passo (já achado na tela); null = balão no centro. */
  target: HTMLElement | null;
  index: number;
  total: number;
  onIndex: (i: number) => void;
  onClose: (skipped: boolean) => void;
}) {
  const last = index === total - 1;
  const el = target;
  const [box, setBox] = useState<Box | null>(null);

  // Rola até o alvo do passo.
  useLayoutEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!el) return;
    if (el.getBoundingClientRect().height > window.innerHeight * 0.3) {
      // Alvo alto: mostra o começo dele logo abaixo do topo fixo (64 px), não o meio.
      el.scrollIntoView({ block: "start", inline: "nearest", behavior: "auto" });
      window.scrollBy({ top: -88, behavior: "auto" });
    } else {
      el.scrollIntoView({ block: "center", inline: "nearest", behavior: reduce ? "auto" : "smooth" });
    }
  }, [el]);

  // Acompanha o alvo enquanto a tela rola, muda de tamanho ou anima.
  useEffect(() => {
    let frame = 0;
    const tick = () => {
      const next = boxOf(el);
      setBox((cur) => (sameBox(cur, next) ? cur : next));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [el]);

  // Setas do teclado andam no tour.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        if (last) onClose(false);
        else onIndex(index + 1);
      } else if (e.key === "ArrowLeft" && index > 0) onIndex(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, last, onIndex, onClose]);

  // Âncora do balão: a área destacada, ou um ponto no alto do centro da tela para passos sem alvo.
  const anchor = useMemo(
    () => ({
      current: {
        getBoundingClientRect: () => {
          const b = boxOf(el);
          if (b) return new DOMRect(b.left, b.top, b.width, b.height);
          return new DOMRect(window.innerWidth / 2, window.innerHeight * 0.3, 0, 0);
        },
      },
    }),
    [el],
  );

  const titleId = `tour-titulo-${index}`;
  const bodyId = `tour-texto-${index}`;

  return (
    <PopoverPrimitive.Root open modal>
      {/* Tela escurecida com o recorte do alvo; bloqueia cliques fora do balão. */}
      <div className="fixed inset-0 z-60" aria-hidden="true">
        {box ? (
          <div
            className="absolute rounded-lg shadow-[0_0_0_9999px_rgb(3_4_6/0.6)] ring-2 ring-brand transition-[top,left,width,height] duration-300 ease-out motion-reduce:transition-none"
            style={box}
          />
        ) : (
          <div className="absolute inset-0" style={{ backgroundColor: "rgb(3 4 6 / 0.6)" }} />
        )}
      </div>
      <PopoverPrimitive.Anchor virtualRef={anchor} />
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          key={index}
          side="bottom"
          align="center"
          sideOffset={12}
          collisionPadding={16}
          updatePositionStrategy="always"
          aria-labelledby={titleId}
          aria-describedby={bodyId}
          data-tour-card
          onEscapeKeyDown={() => onClose(true)}
          onInteractOutside={(e) => e.preventDefault()}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            (e.currentTarget as HTMLElement | null)?.querySelector<HTMLElement>("[data-tour-next]")?.focus();
          }}
          className={cn(
            // Nunca passa do espaço que sobra na tela: o texto rola, os botões ficam sempre à vista.
            "z-61 flex max-h-(--radix-popover-content-available-height) w-[min(22rem,calc(100vw-2rem))] flex-col gap-3 rounded-xl border border-night-line bg-night p-4 text-night-text shadow-2xl outline-none",
            "data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 motion-reduce:animate-none",
          )}
        >
          <div className="flex items-center gap-3">
            {total <= 12 ? (
              <ol className="flex flex-1 gap-1" aria-hidden="true">
                {Array.from({ length: total }, (_, i) => (
                  <li key={i} className={cn("h-1 flex-1 rounded-full", i <= index ? "bg-brand" : "bg-night-line")} />
                ))}
              </ol>
            ) : (
              // Tour longo (o da função): barra contínua em vez de dezenas de pedacinhos.
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-night-line" aria-hidden="true">
                <div className="h-full rounded-full bg-brand transition-[width] motion-reduce:transition-none" style={{ width: `${((index + 1) / total) * 100}%` }} />
              </div>
            )}
            <button
              type="button"
              onClick={() => onClose(true)}
              className="-m-1.5 grid size-8 place-items-center rounded-md text-night-dim hover:bg-night-raised hover:text-night-text focus-visible:outline-2 focus-visible:outline-brand"
              aria-label="Fechar o tour"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
          <div className="grid min-h-0 gap-1.5 overflow-y-auto overscroll-contain">
            <p className="text-xs text-night-dim">
              {tourName} · passo {index + 1} de {total}
            </p>
            <h2 id={titleId} className="font-heading text-lg leading-snug font-semibold text-balance">
              {step.title}
            </h2>
            <p id={bodyId} className="text-sm leading-relaxed text-pretty text-night-text/85">
              {step.body}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2 pt-1">
            {!last && (
              <button
                type="button"
                onClick={() => onClose(true)}
                className="mr-auto rounded-md px-1 text-sm text-night-dim underline-offset-4 hover:text-night-text hover:underline focus-visible:outline-2 focus-visible:outline-brand"
              >
                Pular tour
              </button>
            )}
            {index > 0 && (
              <Button
                type="button"
                variant="outline"
                onClick={() => onIndex(index - 1)}
                className={cn("border-night-line bg-transparent text-night-text hover:bg-night-raised hover:text-night-text", last && "mr-auto")}
              >
                Voltar
              </Button>
            )}
            <Button type="button" data-tour-next onClick={() => (last ? onClose(false) : onIndex(index + 1))} className="ml-auto">
              {last ? "Concluir" : "Próximo"}
            </Button>
          </div>
          {el && <PopoverPrimitive.Arrow className="fill-night" width={14} height={7} />}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
