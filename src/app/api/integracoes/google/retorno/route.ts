import type { NextRequest } from "next/server";
import { GOOGLE_SCOPES, GoogleError, googleExchangeCode } from "@/lib/integrations/google";
import { pullGoogleCalendar } from "@/lib/integrations/calendar-sync";
import { DriveError, driveToken, ensureRoot } from "@/lib/integrations/drive";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkCallback } from "@/lib/integrations/oauth";
import { discoverAccounts, getConnection, recordFailure, saveConnection } from "@/lib/integrations/store";

/** Retorno do login do Google: Google Ads da agência (busca MCCs e contas), Drive da agência (cria a pasta raiz) ou Google Agenda da pessoa. */
export async function GET(request: NextRequest) {
  const c = await checkCallback(request, "google");
  if (!c.ok) return c.response;
  if (c.via !== "session") return c.back("erro=estado");
  const { purpose, owner } = c.target;
  let id: string;
  let accountName: string;
  try {
    const t = await googleExchangeCode(c.code);
    const needed = GOOGLE_SCOPES[purpose][2];
    if (!t.scopes.includes(needed)) return c.back("erro=escopo");
    accountName = t.email;
    if (purpose === "calendar") accountName = `Google Agenda de ${t.email}`;
    id = await saveConnection({
      organizationId: c.user.organizationId,
      provider: "google",
      purpose,
      owner,
      profileId: owner === "user" ? c.user.id : null,
      method: "oauth",
      accountName,
      accountEmail: t.email,
      externalUserId: t.sub,
      scopes: t.scopes,
      token: t.access_token,
      refreshToken: t.refresh_token ?? null,
      expiresAt: new Date(Date.now() + t.expires_in * 1000).toISOString(),
      connectedBy: c.user.id,
    });
  } catch (e) {
    return c.back(`erro=troca&detalhe=${encodeURIComponent(e instanceof GoogleError ? e.message : "Não foi possível concluir a conexão com o Google.")}`);
  }
  const conn = await getConnection(id);
  if (purpose === "calendar") {
    // Reconectar recomeça a leitura da agenda (a conta pode ter mudado).
    await createAdminClient().from("integration_connections").update({ sync_token: null }).eq("id", id);
    await createAdminClient().from("google_calendar_items").delete().eq("connection_id", id);
    await pullGoogleCalendar({ ...conn!, sync_token: null } as never);
    return c.back("conectado=agenda");
  }
  if (purpose === "drive") {
    try {
      await ensureRoot(conn!, await driveToken(conn!));
      return c.back("conectado=drive");
    } catch (e) {
      const message = e instanceof DriveError ? e.message : "Não foi possível criar a pasta no Drive agora.";
      return c.back(`conectado=drive&detalhe=${encodeURIComponent(message)}`);
    }
  }
  try {
    const r = await discoverAccounts(conn!);
    return c.back(`conectado=google&contas=${r.accounts}`);
  } catch (e) {
    const message = await recordFailure(conn!, e);
    return c.back(`conectado=google&detalhe=${encodeURIComponent(message)}`);
  }
}
