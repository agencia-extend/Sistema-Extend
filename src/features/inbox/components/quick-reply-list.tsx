"use client";

import type { QuickReply } from "@/features/inbox/queries";
import { cn } from "@/lib/utils";

/** Respostas rápidas que batem com o "/atalho" digitado (setas escolhem, Enter ou Tab usa, Esc fecha). */
export function QuickReplyList({ matches, active, onPick, onHover }: { matches: QuickReply[]; active: number; onPick: (r: QuickReply) => void; onHover: (i: number) => void }) {
  return (
    <ul id="respostas-rapidas" role="listbox" aria-label="Respostas rápidas" className="absolute inset-x-2 bottom-full z-20 mb-1 max-h-64 overflow-y-auto rounded-lg border bg-popover p-1 shadow-lg sm:inset-x-3">
      {matches.map((r, i) => (
        <li key={r.id} id={`rr-${r.id}`} role="option" aria-selected={i === active}
          onMouseDown={(e) => { e.preventDefault(); onPick(r); }} onMouseEnter={() => onHover(i)}
          className={cn("grid cursor-pointer gap-0.5 rounded-md px-2.5 py-1.5 text-sm", i === active && "bg-accent")}>
          <span className="font-medium">/{r.shortcut}</span>
          <span className="line-clamp-2 text-xs text-muted-foreground">{r.body}</span>
        </li>
      ))}
    </ul>
  );
}
