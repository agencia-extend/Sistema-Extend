import type { Metadata } from "next";
import { Link2, Plus } from "lucide-react";
import { requirePermission } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";
import { todayKey } from "@/domain/media";
import { EmptyState } from "@/components/app/states";
import { Button } from "@/components/ui/button";
import { getModuleAccounts } from "@/features/ads/module-queries";
import { listUtmLinks } from "@/features/traffic/queries";
import { UtmDialog } from "@/features/traffic/components/utm-dialog";
import { UtmList } from "@/features/traffic/components/utm-list";

export const metadata: Metadata = { title: "UTMs" };

/** Links com UTM de todos os clientes (como no HubSystem), com o nome das campanhas sincronizadas para preencher utm_campaign. */
export default async function UtmsPage() {
  const user = await requirePermission(["ads.read"]);
  const canManage = Boolean(user.permissions["optimization.manage"]);
  const accounts = await getModuleAccounts(todayKey(new Date()));
  const supabase = await createClient();
  const [links, { data: camps }, { data: clientRows }] = await Promise.all([
    listUtmLinks(),
    accounts.length
      ? supabase.from("ad_campaigns").select("name, effective_status, ad_account_id").in("ad_account_id", accounts.map((a) => a.id)).order("name").limit(1000)
      : Promise.resolve({ data: [] as { name: string; effective_status: string | null; ad_account_id: string }[] }),
    supabase.from("clients").select("id, name").is("deleted_at", null).in("status", ["ativo", "onboarding"]).order("name"),
  ]);
  const clientOf = new Map(accounts.map((a) => [a.id, a.clientId]));
  // Ativas primeiro, para o nome que a equipe mais usa aparecer no topo.
  const campaigns = (camps ?? [])
    .map((c) => ({ clientId: clientOf.get(c.ad_account_id) ?? null, name: c.name, active: c.effective_status === "ACTIVE" }))
    .sort((a, b) => Number(b.active) - Number(a.active) || a.name.localeCompare(b.name, "pt-BR"));
  const clients = clientRows ?? [];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="max-w-prose text-sm text-muted-foreground">
          Links com UTM de todos os clientes, para saber de onde veio cada contato no site. Os mesmos links aparecem na aba Tráfego de cada cliente.
        </p>
        {canManage && clients.length > 0 && (
          <UtmDialog clients={clients} campaigns={campaigns} trigger={<Button size="sm"><Plus aria-hidden="true" /> Gerar link</Button>} />
        )}
      </div>
      {links.length ? (
        <UtmList rows={links} canManage={canManage} showClient />
      ) : (
        <EmptyState
          icon={Link2}
          title="Nenhum link com UTM ainda"
          description={canManage ? "Gere o primeiro link pelo botão “Gerar link”: escolha o cliente, onde vai ser usado e o endereço do site." : "Quem cuida do tráfego gera os links aqui ou na aba Tráfego do cliente."}
        />
      )}
    </>
  );
}
