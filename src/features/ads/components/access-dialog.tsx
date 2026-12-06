"use client";

import { useMemo, useState, useTransition } from "react";
import { LoaderCircle, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { FormAlert } from "@/components/app/form-field";
import { setAdAccess } from "@/features/ads/access-actions";
import type { AccessAccount, AccessPerson } from "@/features/ads/access-queries";
import { handleResult } from "@/lib/action-feedback";

const PROVIDER = { meta: "Meta", google: "Google Ads" } as const;
const norm = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Escolha das contas liberadas para um gestor, agrupadas por cliente, com busca. */
export function AccessDialog({ person, accounts }: { person: AccessPerson; accounts: AccessAccount[] }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(() => new Set(person.granted));
  const [query, setQuery] = useState("");
  const [alert, setAlert] = useState<string | null>(null);
  const [pending, run] = useTransition();

  const groups = useMemo(() => {
    const q = norm(query.trim());
    const map = new Map<string, AccessAccount[]>();
    for (const a of accounts) {
      const client = a.clientName ?? "Sem cliente";
      if (q && !norm(`${a.name} ${client}`).includes(q)) continue;
      map.set(client, [...(map.get(client) ?? []), a]);
    }
    return [...map.entries()].sort(([x], [y]) => x.localeCompare(y, "pt-BR"));
  }, [accounts, query]);

  const toggle = (id: string, on: boolean) =>
    setSelected((cur) => {
      const next = new Set(cur);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  const save = () => {
    setAlert(null);
    run(async () => {
      const res = await setAdAccess({ profileId: person.id, accountIds: [...selected] });
      if (!res.ok) return void setAlert(res.message);
      handleResult(res);
      setOpen(false);
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (pending) return;
        setOpen(o);
        if (o) { setSelected(new Set(person.granted)); setQuery(""); setAlert(null); }
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">Liberar contas</Button>
      </DialogTrigger>
      <DialogContent className="flex max-h-[90dvh] flex-col sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Contas liberadas para {person.name}</DialogTitle>
          <DialogDescription>
            Marque as contas que {person.name} pode acompanhar e ajustar. Os clientes em que a pessoa já está na equipe continuam valendo.
          </DialogDescription>
        </DialogHeader>
        <FormAlert>{alert}</FormAlert>
        <div className="relative">
          <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            name="busca-conta"
            spellCheck={false}
            aria-label="Buscar conta ou cliente"
            placeholder="Buscar conta ou cliente…"
            autoComplete="off"
            className="pl-8"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="-mx-1 min-h-0 flex-1 overflow-y-auto overscroll-contain px-1">
          {groups.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">Nenhuma conta com esse nome. Confira a busca.</p>
          ) : (
            groups.map(([client, list]) => (
              <fieldset key={client} className="border-b py-3 last:border-b-0">
                <legend className="text-sm font-medium">{client}</legend>
                <ul className="mt-1 grid gap-1">
                  {list.map((a) => (
                    <li key={a.id}>
                      <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 hover:bg-muted/60">
                        <Checkbox checked={selected.has(a.id)} onCheckedChange={(v) => toggle(a.id, v === true)} />
                        <span className="min-w-0 flex-1 truncate text-sm">{a.name}</span>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {PROVIDER[a.provider]}{a.enabled ? "" : ", fora da sincronização"}
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              </fieldset>
            ))
          )}
        </div>
        <DialogFooter className="items-center gap-2 sm:justify-between">
          <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
            {selected.size === 0 ? "Nenhuma conta marcada" : selected.size === 1 ? "1 conta marcada" : `${selected.size} contas marcadas`}
          </p>
          <div className="flex gap-2">
            <Button type="button" variant="ghost" disabled={pending} onClick={() => setOpen(false)}>Cancelar</Button>
            <Button type="button" disabled={pending} onClick={save}>
              {pending && <LoaderCircle aria-hidden="true" className="animate-spin motion-reduce:animate-none" />}
              {pending ? "Salvando…" : "Salvar acesso"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
