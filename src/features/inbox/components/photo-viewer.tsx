"use client";

import { Download, X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";

/** Foto da conversa em tela cheia (fundo escuro, Esc ou X fecha), com baixar, como no WhatsApp. */
export function PhotoViewer({ src, alt, children }: { src: string; alt: string; children: React.ReactNode }) {
  return (
    <DialogPrimitive.Root>
      <DialogPrimitive.Trigger asChild>{children}</DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-neutral-950 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
        <DialogPrimitive.Content className="fixed inset-0 z-50 flex flex-col outline-none" aria-describedby={undefined}>
          <DialogPrimitive.Title className="sr-only">{alt}</DialogPrimitive.Title>
          <div className="flex justify-end gap-1 p-2 pt-[max(0.5rem,env(safe-area-inset-top))]">
            <a href={src} download aria-label="Baixar a foto" className="grid size-11 place-items-center rounded-full text-white/90 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none">
              <Download className="size-5" aria-hidden="true" />
            </a>
            <DialogPrimitive.Close aria-label="Fechar a foto" className="grid size-11 place-items-center rounded-full text-white/90 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none">
              <X className="size-6" aria-hidden="true" />
            </DialogPrimitive.Close>
          </div>
          <DialogPrimitive.Close asChild>
            <div className="flex min-h-0 flex-1 items-center justify-center p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              {/* eslint-disable-next-line @next/next/no-img-element -- arquivo privado servido pelo próprio sistema */}
              <img src={src} alt={alt} className="max-h-full max-w-full object-contain" onClick={(e) => e.stopPropagation()} />
            </div>
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
