"use client";

import { useState, useTransition } from "react";
import { LoaderCircle, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FormAlert, FormField } from "@/components/app/form-field";
import { COMPETITION_LABEL, MATCH_LABEL, MATCH_TYPES, type MatchTypeKey } from "@/domain/ads/google";
import { formatBRL } from "@/domain/shared/money";
import { addIdeas, loadKeywordIdeas } from "@/features/ads/google-actions";
import type { KeywordIdea } from "@/lib/ads/google-manage";
import { handleResult } from "@/lib/action-feedback";

/**
 * Sugestões (como no HubSystem): ideias do Planejador de palavras-chave do Google a partir de palavras e/ou do site,
 * com volume de busca, concorrência e lance; as marcadas entram como palavras-chave de um grupo.
 */
export function GoogleIdeas({ accountId, adGroups, canManage, seeds }: { accountId: string; adGroups: { id: string; name: string }[]; canManage: boolean; seeds: string[] }) {
  const [words, setWords] = useState(seeds.slice(0, 5).join(", "));
  const [url, setUrl] = useState("");
  const [ideas, setIdeas] = useState<KeywordIdea[] | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [group, setGroup] = useState(adGroups[0]?.id ?? "");
  const [matchType, setMatchType] = useState<MatchTypeKey>("PHRASE");
  const [alert, setAlert] = useState<string | null>(null);
  const [loading, runLoad] = useTransition();
  const [saving, runSave] = useTransition();
  const money = (c: number | null) => (c === null ? "—" : formatBRL(c));

  const search = () =>
    runLoad(async () => {
      setAlert(null);
      const keywords = words.split(/[,\n]/).map((w) => w.trim()).filter(Boolean).slice(0, 10);
      const res = await loadKeywordIdeas({ accountId, keywords, url: url.trim() || undefined });
      if (!res.ok) return void setAlert(res.message);
      setIdeas(res.data as KeywordIdea[]);
      setPicked(new Set());
    });

  const add = () =>
    runSave(async () => {
      const res = await addIdeas({ accountId, adGroupId: group, matchType, texts: [...picked] });
      if (!res.ok) return void setAlert(res.message);
      handleResult(res);
      setPicked(new Set());
    });

  return (
    <div className="grid gap-4">
      <form className="grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end" onSubmit={(e) => { e.preventDefault(); search(); }}>
        <FormField label="Palavras de partida" hint="Separe por vírgula (até 10).">
          <Input name="palavras" value={words} onChange={(e) => setWords(e.target.value)} placeholder="Ex.: clareamento dental, dentista…" autoComplete="off" />
        </FormField>
        <FormField label="Site do cliente" optional>
          <Input name="site" type="url" inputMode="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" autoComplete="off" spellCheck={false} />
        </FormField>
        <Button type="submit" disabled={loading}>
          {loading ? <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Search aria-hidden="true" />} {loading ? "Buscando…" : "Buscar ideias"}
        </Button>
      </form>
      <FormAlert>{alert}</FormAlert>
      {ideas && (ideas.length === 0 ? (
        <p className="rounded-xl border border-dashed bg-surface px-4 py-6 text-sm text-muted-foreground">O Google não trouxe ideias para essas palavras. Tente palavras mais gerais ou o site do cliente.</p>
      ) : (
        <>
          {canManage && (
            <div className="flex flex-wrap items-end gap-2 rounded-xl border bg-card p-3">
              <FormField label="Grupo de anúncios">
                <Select value={group} onValueChange={setGroup} disabled={!adGroups.length}>
                  <SelectTrigger className="w-64" aria-label="Grupo de anúncios"><SelectValue placeholder="Nenhum grupo sincronizado" /></SelectTrigger>
                  <SelectContent>{adGroups.map((g) => <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>)}</SelectContent>
                </Select>
              </FormField>
              <FormField label="Correspondência">
                <Select value={matchType} onValueChange={(v) => setMatchType(v as MatchTypeKey)}>
                  <SelectTrigger className="w-40" aria-label="Correspondência"><SelectValue /></SelectTrigger>
                  <SelectContent>{MATCH_TYPES.map((m) => <SelectItem key={m} value={m}>{MATCH_LABEL[m]}</SelectItem>)}</SelectContent>
                </Select>
              </FormField>
              <Button onClick={add} disabled={saving || !picked.size || !group}>
                {saving && <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" />}
                {saving ? "Adicionando…" : `Adicionar ${picked.size || ""} ao grupo`}
              </Button>
            </div>
          )}
          <div className="relative overflow-x-auto rounded-xl border bg-surface">
            <table className="w-full text-sm" aria-label="Ideias de palavras-chave">
              <thead className="border-b bg-muted/40 text-left text-xs whitespace-nowrap text-muted-foreground">
                <tr>
                  {canManage && <th scope="col" className="w-10 px-3 py-2.5"><span className="sr-only">Escolher</span></th>}
                  <th scope="col" className="px-3 py-2.5 font-medium">Ideia</th>
                  <th scope="col" className="px-2.5 py-2.5 text-right font-medium">Buscas por mês</th>
                  <th scope="col" className="px-2.5 py-2.5 font-medium">Concorrência</th>
                  <th scope="col" className="px-4 py-2.5 text-right font-medium">Lance (topo da página)</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {ideas.map((i) => (
                  <tr key={i.text} className="hover:bg-muted/30">
                    {canManage && (
                      <td className="px-3 py-2">
                        <Checkbox aria-label={`Escolher ${i.text}`} checked={picked.has(i.text)}
                          onCheckedChange={(v) => setPicked((cur) => { const n = new Set(cur); if (v === true) n.add(i.text); else n.delete(i.text); return n; })} />
                      </td>
                    )}
                    <th scope="row" className="px-3 py-2 text-left font-medium break-words">{i.text}</th>
                    <td className="px-2.5 py-2 text-right tabular-nums">{i.avgMonthlySearches?.toLocaleString("pt-BR") ?? "—"}</td>
                    <td className="px-2.5 py-2">{COMPETITION_LABEL[i.competition ?? "UNKNOWN"] ?? i.competition}</td>
                    <td className="px-4 py-2 text-right whitespace-nowrap tabular-nums">{money(i.lowBidCents)} a {money(i.highBidCents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ))}
    </div>
  );
}
