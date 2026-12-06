import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, Megaphone } from "lucide-react";
import { requirePermission } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";
import { todayKey } from "@/domain/media";
import { EmptyState } from "@/components/app/states";
import { buttonVariants } from "@/components/ui/button";
import { getModuleAccounts } from "@/features/ads/module-queries";
import { NewCampaignForm } from "@/features/ads/components/create/new-campaign-form";

export const metadata: Metadata = { title: "Nova campanha" };
// Envio da imagem, criação em quatro etapas na Meta e a primeira sincronização da conta.
export const maxDuration = 60;

/** Nova campanha na Meta (como no HubSystem): campanha, público e anúncio de uma vez, com "Conferir com a Meta" antes. */
export default async function NovaCampanhaPage() {
  const user = await requirePermission(["ads.manage"]);
  const accounts = (await getModuleAccounts(todayKey(new Date()))).filter((a) => a.canManage);
  const supabase = await createClient();
  const { data: pages } = await supabase.from("social_profiles").select("external_id, name, client_id").eq("platform", "facebook").order("name");
  const back = (
    <Link href="/anuncios/campanhas" className="inline-flex min-h-9 items-center gap-1 justify-self-start text-sm text-muted-foreground hover:text-foreground">
      <ChevronLeft className="size-4" aria-hidden="true" /> Campanhas
    </Link>
  );

  return (
    <div className="grid gap-4">
      {back}
      <div className="grid gap-1">
        <h2 className="text-lg font-semibold tracking-tight">Nova campanha na Meta</h2>
        <p className="max-w-prose text-sm text-muted-foreground">Campanha, público e anúncio de uma vez. Use “Conferir com a Meta” para validar antes de criar. A criação entra no registro de alterações do cliente.</p>
      </div>
      {!accounts.length ? (
        <EmptyState
          icon={Megaphone}
          title="Nenhuma conta da Meta liberada para criar campanhas"
          description="Criar campanhas exige cuidar do tráfego do cliente e a conexão da Meta autorizada para gerenciar anúncios (ads_management)."
          action={user.permissions["ads.connect"] ? <Link href="/configuracoes/integracoes" className={buttonVariants({ variant: "outline" })}>Abrir Integrações</Link> : undefined}
        />
      ) : (
        <NewCampaignForm
          accounts={accounts.map((a) => ({ id: a.id, name: a.name, clientId: a.clientId, clientName: a.clientName }))}
          pages={(pages ?? []).filter((p) => /^\d+$/.test(p.external_id)).map((p) => ({ id: p.external_id, name: p.name, clientId: p.client_id }))}
        />
      )}
    </div>
  );
}
