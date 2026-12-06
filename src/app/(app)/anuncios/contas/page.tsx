import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";
import { todayKey } from "@/domain/media";
import { formatDateTime } from "@/domain/shared/dates";
import { formatBRL } from "@/domain/shared/money";
import { connectionLabel, metaAccountStatus } from "@/domain/integrations";
import { getModuleAccounts } from "@/features/ads/module-queries";
import { SyncButton } from "@/features/ads/components/sync-button";
import { NoAccounts } from "../filters-row";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Contas" };
// "Sincronizar agora" traz campanhas, conjuntos, anúncios e números da conta.
export const maxDuration = 60;

type Conn = { provider: string; purpose: string; owner_kind: string; status: string; account_name: string | null; last_error: string | null; expires_at: string | null; accounts_synced_at: string | null };

/** Contas de anúncio que a pessoa vê (como no HubSystem): conexão, cliente, situação, saldo, última sincronização e sincronizar uma conta. */
export default async function ContasPage() {
  const user = await requirePermission(["ads.read"]);
  const accounts = await getModuleAccounts(todayKey(new Date()));
  if (!accounts.length) return <NoAccounts canConnect={Boolean(user.permissions["ads.connect"])} />;
  const supabase = await createClient();
  const [{ data: conns }, { data: provs }, { data: profiles }] = await Promise.all([
    supabase.rpc("integration_status"),
    supabase.from("ad_accounts").select("id, provider, account_status_code").in("id", accounts.map((a) => a.id)),
    supabase.from("social_profiles").select("id, platform, name, username, client_id, sync_error, clients(name)").not("client_id", "is", null).order("name"),
  ]);
  const providerOf = new Map((provs ?? []).map((p) => [p.id, p.provider]));
  const agency = ((conns ?? []) as Conn[]).filter((c) => c.owner_kind === "agency" && c.purpose === "ads");
  const canSync = Boolean(user.permissions["ads.manage"]);
  const canConnect = Boolean(user.permissions["ads.connect"]);

  return (
    <>
      <section aria-labelledby="conexoes" className="grid gap-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="conexoes" className="text-sm font-semibold">Conexões da agência</h2>
          {canConnect && <Link href="/configuracoes/integracoes" className="text-sm font-medium text-primary hover:underline">Gerenciar em Integrações</Link>}
        </div>
        <ul className="grid gap-2 sm:grid-cols-2">
          {(["meta", "google"] as const).map((p) => {
            const c = agency.find((x) => x.provider === p);
            const label = c ? connectionLabel({ status: c.status, expiresAt: c.expires_at, hasRefresh: p === "google" }) : "Não conectada";
            const bad = !c || label === "Expirada" || label === "Com erro";
            return (
              <li key={p} className="grid gap-1 rounded-xl border bg-card p-3 text-sm">
                <span className="font-medium">{p === "meta" ? "Meta Ads" : "Google Ads"}</span>
                <span className={cn("inline-flex items-center gap-1.5", bad ? "text-danger" : "text-success")}>
                  <span className={cn("size-2 rounded-full", bad ? "bg-danger" : "bg-success")} aria-hidden="true" />
                  {label}{c?.account_name ? ` · ${c.account_name}` : ""}
                </span>
                {c?.last_error && <span role="alert" className="text-danger">{c.last_error}</span>}
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="contas" className="grid gap-2">
        <h2 id="contas" className="text-sm font-semibold">Contas de anúncio no sistema ({accounts.length})</h2>
        <ul className="divide-y rounded-xl border bg-card">
          {accounts.map((a) => {
            const situation = providerOf.get(a.id) === "google" ? null : metaAccountStatus(a.statusCode ?? undefined);
            return (
              <li key={a.id} className="grid gap-2 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                <div className="min-w-0">
                  <p className="font-medium break-words">{a.name} <span className="text-xs font-normal text-muted-foreground">{providerOf.get(a.id) === "google" ? "Google Ads" : "Meta Ads"}</span></p>
                  <p className="text-sm text-muted-foreground">
                    {a.clientId ? <Link href={`/clientes/${a.clientId}/anuncios`} className="hover:underline">{a.clientName}</Link> : "Sem cliente"}
                    {situation && <> · {situation}</>}
                    {a.fundsCents !== null && <> · saldo {formatBRL(a.fundsCents)}{a.daysLeft !== null ? ` (cerca de ${a.daysLeft} ${a.daysLeft === 1 ? "dia" : "dias"})` : ""}</>}
                  </p>
                  <p className="text-xs text-muted-foreground">{a.syncedAt ? `Sincronizada em ${formatDateTime(a.syncedAt)}` : "Ainda não sincronizada"}</p>
                  {a.syncError && <p role="alert" className="text-sm text-danger">{a.syncError}</p>}
                </div>
                {canSync && <SyncButton clientId={null} accountId={a.id} label={`Sincronizar agora a conta ${a.name}`} />}
              </li>
            );
          })}
        </ul>
        <p className="text-xs text-muted-foreground">A sincronização automática roda a cada 3 horas. Incluir conta, tirar do sistema ou mudar o cliente: Configurações › Integrações.</p>
      </section>

      <section aria-labelledby="perfis" className="grid gap-2">
        <h2 id="perfis" className="text-sm font-semibold">Páginas e Instagram ligados aos clientes</h2>
        {(profiles ?? []).length ? (
          <ul className="divide-y rounded-xl border bg-card text-sm">
            {(profiles ?? []).map((p) => {
              const client = (Array.isArray(p.clients) ? p.clients[0] : p.clients) as { name: string } | null;
              return (
                <li key={p.id} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-4 py-2.5">
                  <span className="min-w-0 break-words">{p.username ? `@${p.username}` : p.name} <span className="text-muted-foreground">({p.platform === "instagram" ? "Instagram" : "Facebook"})</span></span>
                  <span className={cn("text-muted-foreground", p.sync_error && "text-danger")}>{client?.name}{p.sync_error ? ` · ${p.sync_error}` : ""}</span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="rounded-xl border border-dashed bg-surface px-4 py-4 text-sm text-muted-foreground">Nenhuma página ou Instagram ligado a cliente. Ligue em Configurações › Integrações › Páginas e Instagram.</p>
        )}
        <Link href="/publicacoes" className="justify-self-start text-sm font-medium text-primary hover:underline">Programar publicações</Link>
      </section>
    </>
  );
}
