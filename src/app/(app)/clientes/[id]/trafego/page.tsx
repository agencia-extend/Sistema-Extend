import type { Metadata } from "next";
import { Ban, ClipboardList, History, Link2, Plus, Wallet } from "lucide-react";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth/dal";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/app/states";
import { Section } from "@/features/clients/components/section";
import { todayKey } from "@/domain/media";
import { listBudgets, listChanges, listChecks, listLibraryOptions, listRejections, listUtmLinks } from "@/features/traffic/queries";
import { getClient } from "@/features/clients/queries";
import { weekStart } from "@/domain/traffic";
import { CheckHistory } from "@/features/traffic/components/check-history";
import { BudgetDialog } from "@/features/traffic/components/budget-dialog";
import { BudgetList } from "@/features/traffic/components/budget-list";
import { ChangeDialog } from "@/features/traffic/components/change-dialog";
import { ChangeLog } from "@/features/traffic/components/change-log";
import { RejectionDialog } from "@/features/traffic/components/rejection-dialog";
import { RejectionList } from "@/features/traffic/components/rejection-list";
import { UtmDialog } from "@/features/traffic/components/utm-dialog";
import { UtmList } from "@/features/traffic/components/utm-list";
import { getClientConnections } from "@/features/integrations/queries";
import { ClientConnection } from "@/features/integrations/components/client-connection";
import { listPlanClients, listPlans } from "@/features/ads/plan-queries";
import { PlanDialog } from "@/features/ads/components/plans/plan-dialog";
import { PlanList } from "@/features/ads/components/plans/plan-list";
import { clientLeadsData, isLeadPeriod, leadRange } from "@/features/ads/leads/queries";
import { LeadQuality } from "@/features/ads/components/leads/lead-quality";
import { ImportLeadsDialog } from "@/features/ads/components/leads/import-leads-dialog";
import { ReviewLinkDialog } from "@/features/ads/components/leads/review-link-dialog";

export const metadata: Metadata = { title: "Tráfego do cliente" };

/** Aba Tráfego: conexões do cliente (Facebook/Instagram e Google Ads da estrutura dele), qualidade dos leads (RF-T2-01), checklists (RF-OTI-01/02), verbas aprovadas pelo cliente (RF-T2-03), registro de alterações (RF-OTI-03) e reprovações da Meta (RF-T2-02) e links com UTM (RF-ADS-11). */
export default async function TrafegoPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ leads?: string }> }) {
  const user = await requirePermission(["ads.read", "optimization.manage"]);
  const { id } = await params;
  const canManage = Boolean(user.permissions["optimization.manage"]);
  const seesAds = Boolean(user.permissions["ads.read"] || user.permissions["ads.manage"]);
  const today = todayKey(new Date());
  const sp = await searchParams;
  const leadPeriod = isLeadPeriod(sp.leads) ? sp.leads : "30";
  const [leadData, client, changes, budgets, checks, rejections, library, utms, facebook, plans, planClients] = await Promise.all([
    clientLeadsData(id, leadRange(leadPeriod, today)),
    getClient(id),
    listChanges(id),
    listBudgets(id),
    listChecks(id),
    listRejections(id),
    canManage ? listLibraryOptions(id) : Promise.resolve([]),
    listUtmLinks(id),
    seesAds ? getClientConnections(id) : Promise.resolve(null),
    listPlans({ clientId: id }, today),
    canManage ? listPlanClients() : Promise.resolve([]),
  ]);
  if (!client) notFound();
  const planClient = planClients.filter((c) => c.id === id);
  const manageable = new Set(planClient.map((c) => c.id));

  return (
    <div className="grid max-w-5xl gap-10">
      {facebook && (
        <Section id="conexoes" title="Conexões do cliente">
          <div className="grid gap-6 lg:grid-cols-2">
            <section aria-labelledby="conexao-meta" className="grid content-start gap-2">
              <h3 id="conexao-meta" className="text-sm font-semibold">Facebook e Instagram</h3>
              <ClientConnection clientId={id} clientName={client.name} data={facebook.meta} canManage={Boolean(user.permissions["ads.manage"])} />
            </section>
            <section aria-labelledby="conexao-google" className="grid content-start gap-2">
              <h3 id="conexao-google" className="text-sm font-semibold">Google Ads</h3>
              <ClientConnection clientId={id} clientName={client.name} data={facebook.google} canManage={Boolean(user.permissions["ads.manage"])} />
            </section>
          </div>
        </Section>
      )}

      <Section title="Checklists">
        <CheckHistory clientId={id} clientName={client.name} today={today} monday={weekStart(today)} rows={checks} canManage={canManage} />
      </Section>

      <Section
        title="Verba aprovada pelo cliente"
        action={canManage && <BudgetDialog clientId={id} today={today} trigger={<Button size="sm"><Plus aria-hidden="true" /> Registrar verba</Button>} />}
      >
        {budgets.length ? (
          <BudgetList clientId={id} today={today} rows={budgets} canManage={canManage} />
        ) : (
          <EmptyState
            icon={Wallet}
            title="Nenhuma verba registrada"
            description={canManage ? "Quando o cliente aprovar um valor para anúncios, registre aqui com o período, quem aprovou e o print ou áudio da aprovação." : "A equipe de tráfego registra aqui as verbas aprovadas pelo cliente."}
          />
        )}
      </Section>

      <Section
        id="planos"
        title="Planos de campanha"
        action={planClient.length > 0 && <PlanDialog today={today} clients={planClient} trigger={<Button size="sm" variant="outline"><Plus aria-hidden="true" /> Novo plano</Button>} />}
      >
        {plans.length ? (
          <PlanList rows={plans} today={today} showClient={false} manageable={manageable} />
        ) : (
          <EmptyState
            icon={ClipboardList}
            title="Nenhum plano de campanha"
            description={planClient.length ? "Monte o plano antes de subir a campanha: objetivo, orçamento, público, período e criativos. Com o nome padrão, ele se liga sozinho à campanha quando ela aparecer na conta." : "A equipe de tráfego monta aqui os planos de campanha deste cliente."}
          />
        )}
      </Section>

      <Section
        id="leads"
        title="Qualidade dos leads"
        action={canManage && (
          <div className="flex flex-wrap gap-2">
            <ImportLeadsDialog clientId={id} />
            <ReviewLinkDialog clientId={id} clientName={client.name} link={leadData.link} />
          </div>
        )}
      >
        <LeadQuality clientId={id} period={leadPeriod} summary={leadData.summary} leads={leadData.leads} allTime={leadData.allTime} canManage={canManage} />
      </Section>

      <Section
        id="reprovacoes"
        title="Reprovações da Meta"
        action={canManage && <RejectionDialog clientId={id} today={today} library={library} trigger={<Button size="sm" variant="outline"><Plus aria-hidden="true" /> Registrar reprovação</Button>} />}
      >
        {rejections.length ? (
          <RejectionList clientId={id} today={today} rows={rejections} library={library} canManage={canManage} />
        ) : (
          <EmptyState
            icon={Ban}
            title="Nenhuma reprovação registrada"
            description={canManage ? "Quando a Meta reprovar um anúncio, registre o motivo e o que evitar. Aparece para quem pede e produz os próximos criativos deste cliente." : "As reprovações de anúncios deste cliente aparecem aqui, com o motivo."}
          />
        )}
      </Section>

      <Section
        title="Registro de alterações"
        action={canManage && <ChangeDialog clientId={id} today={today} trigger={<Button size="sm" variant="outline"><Plus aria-hidden="true" /> Registrar alteração</Button>} />}
      >
        {changes.length ? (
          <ChangeLog clientId={id} today={today} rows={changes} userId={user.id} canManage={canManage} />
        ) : (
          <EmptyState
            icon={History}
            title="Nenhuma alteração registrada"
            description={canManage ? "Registre cada mudança relevante nas contas (orçamento, público, criativo, pausa) com o motivo. Fica o histórico para a equipe e para o relatório." : "As mudanças feitas nas contas deste cliente aparecem aqui, com o motivo."}
          />
        )}
      </Section>

      <Section
        id="utm"
        title="Links com UTM"
        action={canManage && <UtmDialog clientId={id} trigger={<Button size="sm" variant="outline"><Plus aria-hidden="true" /> Gerar link</Button>} />}
      >
        {utms.length ? (
          <UtmList rows={utms} canManage={canManage} />
        ) : (
          <EmptyState
            icon={Link2}
            title="Nenhum link gerado"
            description={canManage ? "Gere o link do site com UTM para anúncios da Meta e do Google, bio, e-mail ou WhatsApp. Assim o Analytics mostra de onde veio cada visita." : "Os links com UTM deste cliente aparecem aqui para copiar."}
          />
        )}
      </Section>
    </div>
  );
}
