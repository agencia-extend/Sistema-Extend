"use client";

import { useEffect, useState } from "react";
import { MapPin, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FormField } from "@/components/app/form-field";
import { searchLocations } from "@/features/ads/create-actions";

export type Place = { key: string; type: "city" | "region"; label: string; radiusKm: number };
export type AudienceState = { places: Place[]; ageMin: number; ageMax: number; gender: "todos" | "homens" | "mulheres" };

const AGES = Array.from({ length: 48 }, (_, i) => i + 18);
const RADII = [1, 5, 10, 17, 25, 40, 80];

/** Público da campanha: cidades (com raio) e estados pela busca da Meta, idade e gênero. Sem local, o Brasil todo. */
export function AudienceFields({ value, onChange, errors }: { value: AudienceState; onChange: (v: AudienceState) => void; errors: Record<string, string> }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Omit<Place, "radiusKm">[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const set = (patch: Partial<AudienceState>) => onChange({ ...value, ...patch });

  // Busca de cidades e estados, com espera curta entre as teclas.
  useEffect(() => {
    if (query.trim().length < 2) return;
    const t = setTimeout(async () => {
      setSearching(true);
      const res = await searchLocations({ q: query });
      setSearching(false);
      if (res.ok) {
        setResults(res.data as Omit<Place, "radiusKm">[]);
        setSearchError(null);
      } else setSearchError(res.message);
    }, 350);
    return () => clearTimeout(t);
  }, [query]);

  return (
    <fieldset className="grid gap-4 rounded-xl border bg-surface p-4 sm:p-5">
      <legend className="px-1 text-base font-semibold">Público</legend>
      <div className="grid gap-2">
        <FormField label="Onde mostrar" error={errors.countries ?? searchError ?? undefined} hint="Busque cidades ou estados. Sem nenhum, o anúncio vale para o Brasil todo.">
          <Input type="search" name="local" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ex.: Araranguá…" autoComplete="off" spellCheck={false} />
        </FormField>
        {query.trim().length >= 2 && (
          <ul className="grid max-h-56 overflow-y-auto overscroll-contain rounded-lg border" aria-label="Locais encontrados" aria-live="polite">
            {searching && <li className="px-3 py-2 text-sm text-muted-foreground">Buscando…</li>}
            {!searching && results.map((r) => (
              <li key={r.key}>
                <button
                  type="button"
                  className="flex min-h-11 w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
                  onClick={() => {
                    if (!value.places.some((p) => p.key === r.key)) set({ places: [...value.places, { ...r, radiusKm: 17 }] });
                    setQuery("");
                    setResults([]);
                  }}
                >
                  <MapPin className="size-4 text-muted-foreground" aria-hidden="true" />
                  {r.label}
                  <span className="text-xs text-muted-foreground">{r.type === "city" ? "cidade" : "estado"}</span>
                </button>
              </li>
            ))}
            {!searching && !results.length && !searchError && <li className="px-3 py-2 text-sm text-muted-foreground">Nenhum local com “{query}”.</li>}
          </ul>
        )}
        <ul className="flex flex-wrap gap-2" aria-label="Locais escolhidos">
          {!value.places.length && <li className="rounded-full border bg-background px-3 py-1 text-sm">Brasil</li>}
          {value.places.map((p) => (
            <li key={p.key} className="flex items-center gap-2 rounded-full border bg-background py-1 pr-1 pl-3 text-sm">
              {p.label}
              {p.type === "city" && (
                <select
                  aria-label={`Raio em volta de ${p.label}`}
                  value={p.radiusKm}
                  onChange={(e) => set({ places: value.places.map((x) => (x.key === p.key ? { ...x, radiusKm: Number(e.target.value) } : x)) })}
                  className="rounded border bg-background px-1 text-xs text-foreground"
                >
                  {RADII.map((km) => <option key={km} value={km}>+{km} km</option>)}
                </select>
              )}
              <button type="button" onClick={() => set({ places: value.places.filter((x) => x.key !== p.key) })} className="rounded-full p-1 hover:bg-muted" aria-label={`Remover ${p.label}`}>
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField label="Idade mínima" error={errors.ageMin}>
          <Select value={String(value.ageMin)} onValueChange={(v) => set({ ageMin: Number(v) })}>
            <SelectTrigger className="w-full" aria-label="Idade mínima"><SelectValue /></SelectTrigger>
            <SelectContent>{AGES.map((a) => <SelectItem key={a} value={String(a)}>{a}</SelectItem>)}</SelectContent>
          </Select>
        </FormField>
        <FormField label="Idade máxima">
          <Select value={String(value.ageMax)} onValueChange={(v) => set({ ageMax: Number(v) })}>
            <SelectTrigger className="w-full" aria-label="Idade máxima"><SelectValue /></SelectTrigger>
            <SelectContent>{AGES.map((a) => <SelectItem key={a} value={String(a)}>{a === 65 ? "65+" : a}</SelectItem>)}</SelectContent>
          </Select>
        </FormField>
        <FormField label="Gênero">
          <Select value={value.gender} onValueChange={(v) => set({ gender: v as AudienceState["gender"] })}>
            <SelectTrigger className="w-full" aria-label="Gênero"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos</SelectItem>
              <SelectItem value="mulheres">Mulheres</SelectItem>
              <SelectItem value="homens">Homens</SelectItem>
            </SelectContent>
          </Select>
        </FormField>
      </div>
    </fieldset>
  );
}
