import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Search } from "lucide-react";
import { requirePermission } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { parseAdsFilters, rangeLabel } from "@/domain/ads/filters";
import { todayKey } from "@/domain/media";
import { EmptyState } from "@/components/app/states";
import { FormAlert } from "@/components/app/form-field";
import { buttonVariants } from "@/components/ui/button";
import { getModuleAccounts } from "@/features/ads/module-queries";
import { AdsFilterBar } from "@/features/ads/components/module/ads-filter-bar";
import { KeywordsTable, SearchTermsTable } from "@/features/ads/components/module/google-tables";
import { GoogleIdeas } from "@/features/ads/components/module/google-ideas";
import { googleKeywords, googleSearchTerms, type KeywordRow, type SearchTermRow } from "@/lib/ads/google-keywords";
import { GoogleError } from "@/lib/integrations/google";
import { accessToken, getConnection } from "@/lib/integrations/store";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Palavras-chave (Google)" };
export const maxDuration = 60;

const TABS = [
  { key: "palavras", label: "Palavras-chave" },
  { key: "termos", label: "Termos de pesquisa" },
  { key: "sugestoes", label: "Sugestões" },
] as const;

/**
 * RF-ADS-08 (como no HubSystem): palavras-chave e termos de pesquisa de uma conta do Google Ads, consultados na hora, e
 * sugestões do Planejador. Quem cuida do tráfego do cliente pausa/ativa palavras, adiciona termos e negativas.
 */
export default async function GooglePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requirePermission(["ads.read"]);
  const sp = await searchParams;
  const today = todayKey(new Date());
  const filters = parseAdsFilters(sp, today);
  const tab = TABS.find((t) => t.key === sp.aba)?.key ?? "palavras";
  const visible = await getModuleAccounts(today);
  const { data: provs } = visible.length ? await (await createClient()).from("ad_accounts").select("id").eq("provider", "google").in("id", visible.map((a) => a.id)) : { data: [] };
  const googleIds = new Set((provs ?? []).map((p) => p.id));
  const google = visible.filter((a) => googleIds.has(a.id));

  if (!google.length) {
    return (
      <EmptyState
        icon={Search}
        title="Nenhuma conta do Google Ads ligada"
        description="Conecte a MCC da Extend em Configurações › Integrações e ligue as contas aos clientes. As palavras-chave e os termos de pesquisa aparecem aqui."
        action={user.permissions["ads.connect"] ? <Link href="/configuracoes/integracoes" className={buttonVariants({ variant: "outline" })}>Abrir Integrações</Link> : undefined}
      />
    );
  }

  const account = google.find((a) => a.id === filters.accountId) ?? google[0];
  const supabase = await createClient();
  const [{ data: manageable }, { data: groups }] = await Promise.all([
    supabase.rpc("ad_accounts_manageable", { p_ids: [account.id] }),
    tab === "sugestoes" ? supabase.from("ad_sets").select("external_id, name").eq("ad_account_id", account.id).order("name") : Promise.resolve({ data: [] as { external_id: string; name: string }[] }),
  ]);
  const canManage = Boolean(user.permissions["ads.manage"]) && ((manageable ?? []) as string[]).includes(account.id);
  const manage = canManage ? { accountId: account.id } : null;
  let keywords: KeywordRow[] = [];
  let terms: SearchTermRow[] = [];
  let error: string | null = null;
  try {
    const { data: acc } = await createAdminClient().from("ad_accounts").select("external_id, login_customer_id, connection_id").eq("id", account.id).single();
    const conn = acc?.connection_id ? await getConnection(acc.connection_id) : null;
    if (!acc || !conn || conn.status !== "active") throw new GoogleError("invalid_grant");
    const ctx = { token: await accessToken(conn), customerId: acc.external_id.replace(/\D/g, ""), login: acc.login_customer_id?.replace(/\D/g, "") || null };
    if (tab === "palavras") keywords = await googleKeywords(ctx, filters.from, filters.to);
    else if (tab === "termos") terms = await googleSearchTerms(ctx, filters.from, filters.to);
  } catch (e) {
    error = e instanceof GoogleError ? e.message : "O Google Ads não respondeu agora. Tente de novo em alguns minutos.";
  }

  const query = (aba: string) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) if (typeof v === "string" && k !== "aba") q.set(k, v);
    q.set("aba", aba);
    return q.toString();
  };

  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
        <Suspense>
          <AdsFilterBar filters={{ ...filters, accountId: account.id }} clients={[]} accounts={google.map((a) => ({ id: a.id, name: a.clientName ? `${a.clientName} · ${a.name}` : a.name, clientId: null }))} />
        </Suspense>
        <p className="text-xs text-muted-foreground">{rangeLabel(filters.from, filters.to)} · {account.clientName ? `${account.clientName} · ` : ""}{account.name}. Consultado agora no Google Ads.</p>
      </div>
      <nav aria-label="Visões do Google Ads" className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-lg bg-muted p-1">
        {TABS.map((t) => (
          <Link key={t.key} href={`/anuncios/google?${query(t.key)}`} aria-current={tab === t.key ? "page" : undefined}
            className={cn("rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap", tab === t.key ? "bg-background text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground")}>
            {t.label}
          </Link>
        ))}
      </nav>
      {tab === "sugestoes" ? (
        <GoogleIdeas accountId={account.id} canManage={canManage} seeds={[]} adGroups={(groups ?? []).map((g) => ({ id: g.external_id, name: g.name }))} />
      ) : error ? (
        <FormAlert>{error}</FormAlert>
      ) : tab === "palavras" ? (
        <KeywordsTable rows={keywords} manage={manage} />
      ) : (
        <SearchTermsTable rows={terms} manage={manage} />
      )}
      {!canManage && user.permissions["ads.manage"] && <p className="text-xs text-muted-foreground">Para pausar palavras, adicionar termos e negativar, é preciso cuidar do tráfego deste cliente e o Google Ads estar conectado.</p>}
    </>
  );
}
