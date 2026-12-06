"use client";

import { useState, useTransition } from "react";
import { LoaderCircle, Pause, Play, Plus, Ban } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FormAlert, FormField } from "@/components/app/form-field";
import { MATCH_LABEL, MATCH_TYPES, type MatchTypeKey } from "@/domain/ads/google";
import { addTermAsKeyword, addTermAsNegative, setKeywordStatus } from "@/features/ads/google-actions";
import { handleResult } from "@/lib/action-feedback";

/** Pausar ou ativar uma palavra-chave no Google Ads. */
export function KeywordStatusButton({ accountId, adGroupId, criterionId, text, status }: { accountId: string; adGroupId: string; criterionId: string; text: string; status: string }) {
  const [pending, run] = useTransition();
  const active = status === "ENABLED";
  return (
    <Button size="sm" variant="ghost" disabled={pending} aria-label={`${active ? "Pausar" : "Ativar"} a palavra-chave ${text}`}
      onClick={() => run(async () => void handleResult(await setKeywordStatus({ accountId, adGroupId, criterionId, text, active: !active })))}>
      {pending ? <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : active ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
      {active ? "Pausar" : "Ativar"}
    </Button>
  );
}

const MATCH_HINT: Record<MatchTypeKey, string> = {
  EXACT: "Só para essa pesquisa (ou quase igual).",
  PHRASE: "Pesquisas que contêm essa frase.",
  BROAD: "Pesquisas parecidas ou relacionadas.",
};

/** Termo pesquisado: virar palavra-chave do grupo onde apareceu ou negativa da campanha. */
export function TermActions({ accountId, term, adGroupId, campaignId, adGroup, campaign }: { accountId: string; term: string; adGroupId: string; campaignId: string; adGroup: string; campaign: string }) {
  return (
    <div className="flex flex-wrap justify-end gap-1">
      <TermDialog mode="keyword" accountId={accountId} term={term} targetId={adGroupId} targetName={adGroup} />
      <TermDialog mode="negative" accountId={accountId} term={term} targetId={campaignId} targetName={campaign} />
    </div>
  );
}

function TermDialog({ mode, accountId, term, targetId, targetName }: { mode: "keyword" | "negative"; accountId: string; term: string; targetId: string; targetName: string }) {
  const [open, setOpen] = useState(false);
  const [matchType, setMatchType] = useState<MatchTypeKey>(mode === "keyword" ? "PHRASE" : "EXACT");
  const [alert, setAlert] = useState<string | null>(null);
  const [pending, run] = useTransition();
  const keyword = mode === "keyword";
  const save = () =>
    run(async () => {
      setAlert(null);
      const res = keyword
        ? await addTermAsKeyword({ accountId, adGroupId: targetId, text: term, matchType })
        : await addTermAsNegative({ accountId, campaignId: targetId, text: term, matchType });
      if (!res.ok) return void setAlert(res.message);
      handleResult(res);
      setOpen(false);
    });
  return (
    <Dialog open={open} onOpenChange={(o) => { if (!pending) { setOpen(o); setAlert(null); } }}>
      <DialogTrigger asChild>
        <Button size="sm" variant="ghost" aria-label={`${keyword ? "Adicionar como palavra-chave" : "Negativar"}: ${term}`}>
          {keyword ? <Plus aria-hidden="true" /> : <Ban aria-hidden="true" />} {keyword ? "Adicionar" : "Negativar"}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{keyword ? "Adicionar como palavra-chave" : "Negativar na campanha"}</DialogTitle>
          <DialogDescription>
            “{term}” {keyword ? <>vira palavra-chave do grupo <b>{targetName}</b>.</> : <>deixa de mostrar os anúncios da campanha <b>{targetName}</b>.</>}
          </DialogDescription>
        </DialogHeader>
        <FormAlert>{alert}</FormAlert>
        <FormField label="Correspondência" hint={MATCH_HINT[matchType]}>
          <Select value={matchType} onValueChange={(v) => setMatchType(v as MatchTypeKey)}>
            <SelectTrigger className="w-full" aria-label="Correspondência"><SelectValue /></SelectTrigger>
            <SelectContent>{MATCH_TYPES.map((m) => <SelectItem key={m} value={m}>{MATCH_LABEL[m]}</SelectItem>)}</SelectContent>
          </Select>
        </FormField>
        <DialogFooter>
          <Button onClick={save} disabled={pending}>
            {pending && <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" />}
            {pending ? "Enviando…" : keyword ? "Adicionar palavra-chave" : "Negativar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
