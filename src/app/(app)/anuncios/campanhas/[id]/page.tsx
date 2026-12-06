import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { requirePermission } from "@/lib/auth/dal";
import { GROUP_LABEL, adsQuery, objectiveLabel, parseAdsFilters, rangeLabel } from "@/domain/ads/filters";
import { todayKey } from "@/domain/media";
import { formatDateTime } from "@/domain/shared/dates";
import { formatBRL } from "@/domain/shared/money";
import { getCampaignDetail } from "@/features/ads/module-queries";
import { AdsFilterBar } from "@/features/ads/components/module/ads-filter-bar";
import { EfficiencyGrid, KpiGrid } from "@/features/ads/components/module/kpi";
import { SpendChart } from "@/features/ads/components/module/charts";
import { AdSetsTable } from "@/features/ads/components/module/adsets-table";
import { AdsTable } from "@/features/ads/components/module/ads-table";
import { CampaignAdjust } from "@/features/ads/components/campaign-adjust";
import { StatusDot } from "@/features/ads/components/panel-table";

export const metadata: Metadata = { title: "Campanha" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Detalhe da campanha (como no HubSystem): números do período, investimento no tempo, conjuntos e anúncios de cada conjunto. */
export default async function CampanhaPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requirePermission(["ads.read"]);
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const today = todayKey(new Date());
  const sp = await searchParams;
  const filters = parseAdsFilters(sp, today);
  const detail = await getCampaignDetail(id, filters, today);
  if (!detail) notFound();
  const { campaign: c, totals, previous, series, sets, adsBySet } = detail;
  const google = c.provider === "google";
  const setNoun = google ? "Grupos de anúncios" : "Conjuntos de anúncios";
  const groups = [
    ...sets.map((s) => ({ id: s.id, name: s.name, status: s.status, ads: adsBySet.get(s.id) ?? [] })),
    ...(adsBySet.get(null)?.length ? [{ id: "sem-conjunto", name: google ? "Sem grupo" : "Sem conjunto", status: null, ads: adsBySet.get(null)! }] : []),
  ];
  const canRequest = Boolean(user.permissions["creatives.request.create"]);
  const backQuery = adsQuery({ ...filters, clientId: undefined, accountId: undefined });

  return (
    <>
      <div className="grid gap-3">
        <Link href={`/anuncios/campanhas${backQuery ? `?${backQuery}` : ""}`} className="inline-flex min-h-9 items-center gap-1 justify-self-start text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft className="size-4" aria-hidden="true" /> Campanhas
        </Link>
        <div className="grid gap-2">
          <h2 className="min-w-0 text-lg font-semibold tracking-tight break-words">{c.name}</h2>
          <dl className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
            <div className="flex items-center gap-1.5"><dt className="sr-only">Status</dt><dd><StatusDot status={c.status} /></dd></div>
            <div className="flex gap-1.5"><dt className="text-muted-foreground">Plataforma</dt><dd>{google ? "Google Ads" : "Meta Ads"}</dd></div>
            {c.clientId && (
              <div className="flex gap-1.5"><dt className="text-muted-foreground">Cliente</dt><dd><Link href={`/clientes/${c.clientId}/anuncios`} className="hover:underline">{c.clientName}</Link></dd></div>
            )}
            <div className="flex gap-1.5"><dt className="text-muted-foreground">Conta</dt><dd>{c.accountName}</dd></div>
            {c.objective && <div className="flex gap-1.5"><dt className="text-muted-foreground">{google ? "Tipo" : "Objetivo"}</dt><dd>{objectiveLabel(c.objective)}</dd></div>}
            {c.dailyBudgetCents != null && <div className="flex gap-1.5"><dt className="text-muted-foreground">Orçamento diário</dt><dd className="tabular-nums">{formatBRL(c.dailyBudgetCents)}</dd></div>}
            {c.lifetimeBudgetCents != null && <div className="flex gap-1.5"><dt className="text-muted-foreground">Orçamento total</dt><dd className="tabular-nums">{formatBRL(c.lifetimeBudgetCents)}</dd></div>}
            <div className="flex gap-1.5"><dt className="text-muted-foreground">Sincronizada em</dt><dd>{formatDateTime(c.lastSeenAt)}</dd></div>
          </dl>
          {c.canManage && <div><CampaignAdjust campaign={{ id: c.id, name: c.name, status: c.status, dailyBudgetCents: c.dailyBudgetCents }} /></div>}
        </div>
      </div>

      <div className="grid gap-2">
        <Suspense>
          <AdsFilterBar filters={filters} clients={[]} accounts={[]} withGroup />
        </Suspense>
        <p className="text-xs text-muted-foreground">{rangeLabel(filters.from, filters.to)} · comparado a {rangeLabel(filters.prevFrom, filters.prevTo)}</p>
      </div>

      <KpiGrid totals={totals} previous={previous} />
      <EfficiencyGrid totals={totals} />
      <SpendChart title={`Investimento por ${GROUP_LABEL[filters.group]}`} data={series} />

      <section aria-labelledby="conjuntos" className="grid gap-2">
        <h2 id="conjuntos" className="text-sm font-semibold">{setNoun}</h2>
        {sets.length ? (
          <AdSetsTable rows={sets} />
        ) : (
          <p className="rounded-xl border border-dashed bg-surface px-4 py-6 text-sm text-muted-foreground">
            {google
              ? "Esta campanha não tem grupos de anúncios sincronizados. Campanhas Performance Max não usam grupos; os resultados ficam no total da campanha."
              : "Esta campanha não tem conjuntos com esses filtros. Os conjuntos chegam na sincronização (a cada 3 horas ou em “Sincronizar agora”)."}
          </p>
        )}
      </section>

      {groups.map((g) => (
        <section key={g.id} id={`conjunto-${g.id}`} aria-labelledby={`t-${g.id}`} className="grid scroll-mt-20 gap-2">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h3 id={`t-${g.id}`} className="text-sm font-semibold break-words">Anúncios de {g.name}</h3>
            {g.status && <span className="text-xs"><StatusDot status={g.status} /></span>}
            <span className="text-xs text-muted-foreground">{g.ads.length} {g.ads.length === 1 ? "anúncio" : "anúncios"}</span>
          </div>
          <AdsTable rows={g.ads} canRequest={canRequest} />
        </section>
      ))}
    </>
  );
}
