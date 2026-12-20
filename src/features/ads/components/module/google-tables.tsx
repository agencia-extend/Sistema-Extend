import { KEYWORD_STATUS_LABEL, MATCH_LABEL, TERM_STATUS_LABEL, keywordKpis } from "@/domain/ads/google";
import { formatBRL } from "@/domain/shared/money";
import type { KeywordRow, SearchTermRow } from "@/lib/ads/google-keywords";
import { KeywordStatusButton, TermActions } from "./google-row-actions";

/** Com `manage`, cada linha ganha as ações (pausar/ativar palavra; adicionar ou negativar termo). */
type Manage = { accountId: string } | null;

const int = (n: number) => n.toLocaleString("pt-BR");
const pct = (n: number | null) => (n === null ? "—" : `${n.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}%`);
const money = (c: number | null) => (c === null ? "—" : formatBRL(c));
const conv = (n: number) => n.toLocaleString("pt-BR", { maximumFractionDigits: 2 });

function Empty({ children }: { children: string }) {
  return <p className="rounded-xl border border-dashed bg-surface px-4 py-6 text-sm text-muted-foreground">{children}</p>;
}

const TH = "px-2.5 py-2.5 text-right font-medium";

/** Palavras-chave com correspondência, situação, índice de qualidade e números do período (RF-ADS-08). */
export function KeywordsTable({ rows, manage = null }: { rows: KeywordRow[]; manage?: Manage }) {
  if (!rows.length) return <Empty>Nenhuma palavra-chave nesta conta (campanhas de Pesquisa com palavras-chave aparecem aqui).</Empty>;
  return (
    <div className="relative overflow-x-auto rounded-xl border bg-surface">
      <table className="w-full text-sm" aria-label="Palavras-chave">
        <thead className="border-b bg-muted/40 text-left text-xs whitespace-nowrap text-muted-foreground">
          <tr>
            <th scope="col" className="px-4 py-2.5 font-medium">Palavra-chave</th>
            <th scope="col" className="px-2.5 py-2.5 font-medium">Correspondência</th>
            <th scope="col" className={TH}>Qualidade</th>
            <th scope="col" className={TH}>Impressões</th>
            <th scope="col" className={TH}>Cliques</th>
            <th scope="col" className={TH}>CTR</th>
            <th scope="col" className={TH}>CPC</th>
            <th scope="col" className={TH}>Custo</th>
            <th scope="col" className={TH}>Conversões</th>
            <th scope="col" className="px-4 py-2.5 text-right font-medium">Custo/conversão</th>
            {manage && <th scope="col" className="px-2 py-2.5"><span className="sr-only">Ações</span></th>}
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((k) => {
            const kpi = keywordKpis(k);
            return (
              <tr key={`${k.adGroupId}~${k.criterionId}`} className="align-top hover:bg-muted/30">
                <th scope="row" className="max-w-72 min-w-52 px-4 py-2.5 text-left font-normal">
                  <span className="block font-medium break-words">{k.text}</span>
                  <span className="block text-xs break-words text-muted-foreground">{KEYWORD_STATUS_LABEL[k.status] ?? k.status} · {k.campaign} › {k.adGroup}</span>
                </th>
                <td className="px-2.5 py-2.5 whitespace-nowrap">{MATCH_LABEL[k.matchType] ?? k.matchType}</td>
                <td className="px-2.5 py-2.5 text-right tabular-nums">{k.qualityScore ?? "—"}</td>
                <td className="px-2.5 py-2.5 text-right tabular-nums">{int(k.impressions)}</td>
                <td className="px-2.5 py-2.5 text-right tabular-nums">{int(k.clicks)}</td>
                <td className="px-2.5 py-2.5 text-right tabular-nums">{pct(kpi.ctr)}</td>
                <td className="px-2.5 py-2.5 text-right whitespace-nowrap tabular-nums">{money(kpi.cpcCents)}</td>
                <td className="px-2.5 py-2.5 text-right font-medium whitespace-nowrap tabular-nums">{formatBRL(k.costCents)}</td>
                <td className="px-2.5 py-2.5 text-right tabular-nums">{conv(k.conversions)}</td>
                <td className="px-4 py-2.5 text-right whitespace-nowrap tabular-nums">{money(kpi.cpaCents)}</td>
                {manage && <td className="px-2 py-1.5 text-right"><KeywordStatusButton accountId={manage.accountId} adGroupId={k.adGroupId} criterionId={k.criterionId} text={k.text} status={k.status} /></td>}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Termos que acionaram os anúncios no período, com a palavra-chave que acionou (RF-ADS-08). */
export function SearchTermsTable({ rows, manage = null }: { rows: SearchTermRow[]; manage?: Manage }) {
  if (!rows.length) return <Empty>Nenhum termo de pesquisa no período. Termos aparecem quando há impressões em campanhas de Pesquisa.</Empty>;
  return (
    <div className="relative overflow-x-auto rounded-xl border bg-surface">
      <table className="w-full text-sm" aria-label="Termos de pesquisa">
        <thead className="border-b bg-muted/40 text-left text-xs whitespace-nowrap text-muted-foreground">
          <tr>
            <th scope="col" className="px-4 py-2.5 font-medium">Termo pesquisado</th>
            <th scope="col" className="px-2.5 py-2.5 font-medium">Palavra-chave</th>
            <th scope="col" className={TH}>Impressões</th>
            <th scope="col" className={TH}>Cliques</th>
            <th scope="col" className={TH}>CTR</th>
            <th scope="col" className={TH}>Custo</th>
            <th scope="col" className="px-4 py-2.5 text-right font-medium">Conversões</th>
            {manage && <th scope="col" className="px-2 py-2.5"><span className="sr-only">Ações</span></th>}
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((t) => (
            <tr key={`${t.adGroupId}~${t.term}`} className="align-top hover:bg-muted/30">
              <th scope="row" className="max-w-72 min-w-52 px-4 py-2.5 text-left font-normal">
                <span className="block font-medium break-words">{t.term}</span>
                <span className="block text-xs break-words text-muted-foreground">{TERM_STATUS_LABEL[t.status] ?? t.status} · {t.campaign} › {t.adGroup}</span>
              </th>
              <td className="px-2.5 py-2.5">{t.keyword ? <>{t.keyword}{t.matchType && <span className="text-xs text-muted-foreground"> ({MATCH_LABEL[t.matchType] ?? t.matchType})</span>}</> : "—"}</td>
              <td className="px-2.5 py-2.5 text-right tabular-nums">{int(t.impressions)}</td>
              <td className="px-2.5 py-2.5 text-right tabular-nums">{int(t.clicks)}</td>
              <td className="px-2.5 py-2.5 text-right tabular-nums">{pct(keywordKpis(t).ctr)}</td>
              <td className="px-2.5 py-2.5 text-right font-medium whitespace-nowrap tabular-nums">{formatBRL(t.costCents)}</td>
              <td className="px-4 py-2.5 text-right tabular-nums">{conv(t.conversions)}</td>
              {manage && <td className="px-2 py-1.5"><TermActions accountId={manage.accountId} term={t.term} adGroupId={t.adGroupId} campaignId={t.campaignId} adGroup={t.adGroup} campaign={t.campaign} /></td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
