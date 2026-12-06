import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";
import { todayKey } from "@/domain/media";
import { DEFAULT_SCHEDULE, FREQUENCY_LABEL, type ReportFrequency } from "@/domain/ads/report";
import { formatDateTime } from "@/domain/shared/dates";
import { getModuleAccounts } from "@/features/ads/module-queries";
import { ClientGroupPicker } from "@/features/ads/components/client-group-picker";
import { NoAccounts } from "../filters-row";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Alertas e relatórios" };

const KIND: Record<string, string> = { teste: "Teste", alerta: "Alerta", relatorio: "Relatório" };

/**
 * Alertas e relatórios no WhatsApp (como no HubSystem): para onde vai o relatório de cada cliente (o grupo dele),
 * quando sai, o grupo dos alertas internos e o histórico de envios.
 */
export default async function RelatoriosWhatsappPage() {
  const user = await requirePermission(["ads.read"]);
  const accounts = await getModuleAccounts(todayKey(new Date()));
  if (!accounts.length) return <NoAccounts canConnect={Boolean(user.permissions["ads.connect"])} />;
  const clients = [...new Map(accounts.filter((a) => a.clientId).map((a) => [a.clientId!, a.clientName ?? "Cliente"])).entries()]
    .map(([id, name]) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  const canLink = Boolean(user.permissions["integrations.manage"]);
  const supabase = await createClient();
  const [{ data: status }, { data: settings }] = await Promise.all([
    supabase.rpc("whatsapp_status"),
    supabase.from("client_report_settings").select("client_id, frequency, send_hour, month_day").in("client_id", clients.map((c) => c.id)),
  ]);
  const conn = (status ?? [])[0] ?? null;
  const [{ data: groups }, { data: sends }] = conn
    ? await Promise.all([
        supabase.from("whatsapp_groups").select("id, name, client_id, is_alerts, is_reports").eq("connection_id", conn.id).order("name"),
        canLink
          ? supabase.from("whatsapp_outbox").select("id, kind, chat_name, ok, error, created_at").eq("connection_id", conn.id).in("kind", ["relatorio", "alerta"]).order("created_at", { ascending: false }).limit(30)
          : Promise.resolve({ data: [] as { id: string; kind: string; chat_name: string | null; ok: boolean; error: string | null; created_at: string }[] }),
      ])
    : [{ data: [] }, { data: [] }];
  const pickerGroups = (groups ?? []).map((g) => ({ id: g.id, name: g.name, clientId: g.client_id, isAlerts: g.is_alerts, isReports: g.is_reports }));
  const alertsGroup = (groups ?? []).find((g) => g.is_alerts) ?? null;
  const schedule = new Map((settings ?? []).map((s) => [s.client_id, s]));
  const when = (clientId: string) => {
    const s = schedule.get(clientId);
    const f = (s?.frequency ?? DEFAULT_SCHEDULE.frequency) as ReportFrequency;
    if (f === "desligado") return FREQUENCY_LABEL.desligado;
    const hour = s?.send_hour ?? DEFAULT_SCHEDULE.hour;
    return `${FREQUENCY_LABEL[f]}${f === "mensal" ? `, dia ${s?.month_day ?? 1}` : ""}, às ${hour}h`;
  };
  const linked = clients.filter((c) => pickerGroups.some((g) => g.clientId === c.id)).length;

  return (
    <>
      <p className="max-w-prose text-sm text-muted-foreground">
        O relatório de anúncios de cada cliente sai sozinho no grupo do WhatsApp dele, no horário escolhido na aba Anúncios do cliente, com o PDF junto.
        Os alertas das contas (saldo acabando, conta parada, anúncio reprovado) vão para o grupo interno da equipe.{" "}
        <Link href="/configuracoes/relatorios" className="font-medium text-primary hover:underline">Modelos do relatório</Link>
        {" · "}
        <Link href="/anuncios/alertas" className="font-medium text-primary hover:underline">Limites dos alertas</Link>
      </p>

      {!conn ? (
        <p role="alert" className="rounded-md border border-warning/40 bg-warning-soft px-3 py-2 text-sm">
          O WhatsApp da Extend não está conectado: nada é enviado.{canLink && <> <Link href="/configuracoes/whatsapp" className="font-medium underline">Conectar</Link></>}
        </p>
      ) : conn.status !== "WORKING" ? (
        <p role="alert" className="rounded-md border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger">
          O WhatsApp está desconectado ({conn.status}): os envios ficam parados.{canLink && <> <Link href="/configuracoes/whatsapp" className="font-medium underline">Reconectar</Link></>}
        </p>
      ) : null}

      <section aria-labelledby="destinos" className="grid gap-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="destinos" className="text-sm font-semibold">Grupo de cada cliente</h2>
          <span className="text-xs text-muted-foreground tabular-nums">{linked} de {clients.length} {clients.length === 1 ? "cliente" : "clientes"} com grupo</span>
        </div>
        <ul className="divide-y rounded-xl border bg-card">
          {clients.map((c) => {
            const g = pickerGroups.find((x) => x.clientId === c.id);
            return (
              <li key={c.id} className="grid gap-2 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_16rem] sm:items-center">
                <div className="min-w-0">
                  <Link href={`/clientes/${c.id}/anuncios`} className="font-medium break-words hover:underline">{c.name}</Link>
                  <p className={cn("text-xs", g ? "text-muted-foreground" : "text-warning")}>{g ? when(c.id) : "Sem grupo: o relatório não é enviado."}</p>
                </div>
                {canLink && conn ? <ClientGroupPicker client={c} groups={pickerGroups} /> : <span className="text-sm">{g?.name ?? "—"}</span>}
              </li>
            );
          })}
        </ul>
        {canLink && conn && pickerGroups.length === 0 && (
          <p className="text-xs text-muted-foreground">Nenhum grupo encontrado. Em Configurações › WhatsApp, use “Buscar grupos”.</p>
        )}
      </section>

      <section aria-labelledby="alertas-grupo" className="grid gap-1 rounded-xl border bg-card p-4 text-sm">
        <h2 id="alertas-grupo" className="font-semibold">Alertas internos</h2>
        <p className="text-muted-foreground">
          {alertsGroup ? <>Vão para o grupo <b className="text-foreground">{alertsGroup.name}</b>, a cada 5 minutos, um por alerta.</> : "Nenhum grupo marcado para os alertas: eles ficam só no sistema (Anúncios › Alertas e notificações)."}
          {canLink && <> <Link href="/configuracoes/whatsapp" className="font-medium text-primary hover:underline">Trocar em Configurações › WhatsApp</Link></>}
        </p>
      </section>

      {canLink && (
        <section aria-labelledby="historico" className="grid gap-2">
          <h2 id="historico" className="text-sm font-semibold">Últimos envios</h2>
          {(sends ?? []).length ? (
            <ul className="divide-y rounded-xl border bg-card text-sm">
              {(sends ?? []).map((s) => (
                <li key={s.id} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-4 py-2.5">
                  <span className="min-w-0 break-words">{KIND[s.kind] ?? s.kind} · {s.chat_name ?? "grupo"}</span>
                  <span className={cn("text-xs tabular-nums", s.ok ? "text-muted-foreground" : "text-danger")}>{s.ok ? formatDateTime(s.created_at) : `Falhou em ${formatDateTime(s.created_at)}: ${s.error ?? "sem detalhe"}`}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl border border-dashed bg-surface px-4 py-4 text-sm text-muted-foreground">Nenhum relatório ou alerta enviado ainda.</p>
          )}
        </section>
      )}
    </>
  );
}
