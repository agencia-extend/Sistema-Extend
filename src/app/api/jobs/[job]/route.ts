import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendPush } from "@/lib/push";
import { syncAdAccounts } from "@/lib/ads/sync";
import { forwardAdAlerts } from "@/lib/whatsapp/alerts";
import { sendScheduledReports } from "@/lib/whatsapp/reports";
import { syncSocial } from "@/lib/social/meta-social";
import { runPublisher } from "@/lib/social/publisher";
import { runWhatsappImports } from "@/lib/whatsapp/history";
import { runCadenceSends } from "@/lib/crm/cadence-runner";
import { pullAllCalendars } from "@/lib/integrations/calendar-sync";
import { checkBackups } from "@/lib/backup-watch";

// Relógio do banco: pg_cron → pg_net → POST /api/jobs/<job> com "Authorization: Bearer <JOBS_TOKEN>".
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function authorized(request: NextRequest): boolean {
  const expected = process.env.JOBS_TOKEN;
  const got = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!expected || got.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(got), Buffer.from(expected));
}

async function notificationsJob() {
  const admin = createAdminClient();
  const { data, error } = await admin.rpc("claim_pending_pushes", { p_limit: 200 });
  if (error) throw error;
  const rows = (data ?? []) as { id: string; user_id: string; title: string; body: string | null; href: string | null; kind: string }[];
  const res = await sendPush(
    rows.map((n) => ({ key: n.id, userId: n.user_id, payload: { title: n.title, body: n.body, href: n.href, tag: n.kind } })),
  );
  const { error: finErr } = await admin.rpc("finish_pushes", { p_sent: res.sent, p_skipped: res.skipped, p_failed: res.failed });
  if (finErr) throw finErr;
  return { claimed: rows.length, sent: res.sent.length, skipped: res.skipped.length, failed: res.failed.length };
}

const JOBS: Record<string, () => Promise<unknown>> = {
  notifications: notificationsJob,
  // Anúncios da Meta e do Google Ads (RF-ADS-03): as contas mais atrasadas primeiro, dentro de ~45 s; o resto na próxima.
  "ads-sync": () => syncAdAccounts({ trigger: "cron", budgetMs: 45_000 }),
  // Alertas de anúncios no grupo interno do WhatsApp (RF-ALE-02).
  "whatsapp-alerts": forwardAdAlerts,
  // Relatórios de anúncios no grupo do WhatsApp de cada cliente, na frequência e no horário dele (RF-REL-01).
  "whatsapp-reports": () => sendScheduledReports(),
  // Páginas e Instagram dos clientes e as últimas publicações (RF-CON-02).
  "social-sync": () => syncSocial({ budgetMs: 45_000 }),
  // Publicações programadas no Facebook e no Instagram (RF-CON-03).
  "publish-posts": runPublisher,
  // "Compilar conversas" do WhatsApp continua com a tela fechada.
  "whatsapp-import": () => runWhatsappImports(45_000),
  // Mensagens automáticas das cadências do Comercial (RF-CRM-06).
  "cadence-send": () => runCadenceSends(),
  // Agenda com o Google: o que mudou na agenda de quem conectou (a cada 15 minutos).
  "agenda-google": () => pullAllCalendars(45_000),
  // Vigia do backup: avisa os administradores se nenhuma cópia nova chegou ao Drive em 36 h.
  "backup-check": checkBackups,
};

export async function POST(request: NextRequest, { params }: { params: Promise<{ job: string }> }) {
  if (!authorized(request)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { job } = await params;
  const run = JOBS[job];
  if (!run) return NextResponse.json({ error: "job desconhecido" }, { status: 404 });
  try {
    const result = await run();
    return NextResponse.json({ ok: true, job, result });
  } catch (e) {
    console.error(`[jobs/${job}]`, (e as Error)?.message ?? e);
    return NextResponse.json({ ok: false, job, error: "falha ao executar o job" }, { status: 500 });
  }
}
