import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { driveToken, type DriveError } from "@/lib/integrations/drive";
import type { StoredConnection } from "@/lib/integrations/store";

// Vigia do backup (docs/06 e docs/21): o scripts/backup-db.mjs roda no computador (ou na VPS) e manda uma cópia
// cifrada para o Drive da agência. Se a máquina ficar desligada, nada avisa lá; por isso o servidor confere no Drive
// se chegou cópia nova nas últimas 36 h e, se não, avisa os administradores (uma vez por dia).
const MAX_AGE_HOURS = 36;

/** O que está errado com o backup desta organização (ou null se chegou cópia recente). */
async function backupProblem(conn: StoredConnection): Promise<string | null> {
  if (conn.status !== "active") {
    return "o Google Drive da agência está desconectado, então a cópia do backup fora do computador parou. Reconecte em Configurações › Integrações com a conta extend.gt@gmail.com.";
  }
  try {
    const token = await driveToken(conn);
    const since = new Date(Date.now() - MAX_AGE_HOURS * 3_600_000).toISOString();
    const q = `appProperties has { key='extend_backup' and value='1' } and trashed = false and createdTime > '${since}'`;
    const res = await fetch(`https://www.googleapis.com/drive/v3/files?${new URLSearchParams({ q, fields: "files(id)", pageSize: "1", spaces: "drive" })}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) return `o Google Drive não respondeu (${res.status}) ao conferir o backup.`;
    const { files } = (await res.json()) as { files?: unknown[] };
    if (!files?.length) {
      return `nenhuma cópia nova chegou ao Drive nas últimas ${MAX_AGE_HOURS} horas. Confira se o computador (ou a VPS) que faz o backup ficou ligado e veja o backup.log.`;
    }
    return null;
  } catch (e) {
    return `não deu para conferir o backup no Drive: ${(e as DriveError).message ?? "erro"}`;
  }
}

export async function checkBackups() {
  const db = createAdminClient();
  const { data: conns } = await db
    .from("integration_connections")
    .select("*")
    .eq("provider", "google")
    .eq("purpose", "drive")
    .eq("owner_kind", "agency");

  const results: { organization: string; ok: boolean; reason?: string }[] = [];
  for (const conn of (conns ?? []) as StoredConnection[]) {
    const problem = await backupProblem(conn);
    results.push({ organization: conn.organization_id, ok: !problem, reason: problem ?? undefined });
    if (!problem) continue;

    const { data: admins } = await db
      .from("user_roles")
      .select("user_id, roles!inner(key), profiles!inner(organization_id, is_active)")
      .eq("roles.key", "admin")
      .eq("profiles.organization_id", conn.organization_id)
      .eq("profiles.is_active", true);
    const users = [...new Set((admins ?? []).map((a) => a.user_id))];
    if (users.length) {
      await db.rpc("notify_users", {
        p_users: users, p_kind: "system", p_title: "Backup do sistema atrasado", p_body: problem,
        p_href: "/configuracoes/integracoes", p_dedupe_key: `backup-atrasado:${new Date().toISOString().slice(0, 10)}`, p_actor: null as unknown as string,
      });
    }
  }
  return results;
}
