import "server-only";
import { deleteErrorMessage } from "@/domain/posts";
import { graph } from "@/lib/integrations/meta";
import { accessToken, getConnection } from "@/lib/integrations/store";
import { createAdminClient } from "@/lib/supabase/admin";

type Graph = { success?: boolean; access_token?: string; error?: { code?: number; error_subcode?: number; error_user_msg?: string; message?: string } };

async function graphCall(method: "GET" | "DELETE", path: string, token: string): Promise<Graph> {
  try {
    const res = await fetch(`${graph(path)}${path.includes("?") ? "&" : "?"}access_token=${encodeURIComponent(token)}`, {
      method,
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
    return (await res.json().catch(() => ({}))) as Graph;
  } catch {
    return { error: { message: "sem resposta da Meta (rede)" } };
  }
}

/**
 * Apaga na Meta um post publicado pelo sistema. Facebook: com o token da página (pages_manage_posts).
 * Instagram: com o token da conexão (instagram_manage_contents). Post que já não existe lá conta como apagado.
 * A permissão de quem pediu já foi conferida no banco (post_for_delete).
 */
export async function deleteOnMeta(profileId: string, externalId: string): Promise<{ ok: true } | { ok: false; message: string }> {
  const db = createAdminClient();
  const { data: profile } = await db.from("social_profiles").select("platform, external_id, connection_id").eq("id", profileId).single();
  if (!profile) return { ok: false, message: "O perfil desta publicação não existe mais no sistema." };
  const conn = profile.connection_id ? await getConnection(profile.connection_id) : null;
  if (!conn || conn.status !== "active") return { ok: false, message: "A conexão da Meta deste perfil está parada. Reconecte em Configurações › Integrações e tente de novo." };

  let token: string;
  try {
    token = await accessToken(conn);
  } catch {
    return { ok: false, message: "Não deu para ler o acesso à Meta. Reconecte em Configurações › Integrações." };
  }
  if (profile.platform === "facebook") {
    const page = await graphCall("GET", `/${profile.external_id}?fields=access_token`, token);
    if (page.access_token) token = page.access_token;
  }
  const r = await graphCall("DELETE", `/${externalId}`, token);
  if (r.success || (!r.error && r.success !== false)) return { ok: true };
  const e = deleteErrorMessage(r.error?.code, r.error?.error_subcode, r.error?.error_user_msg ?? r.error?.message);
  return e.gone ? { ok: true } : { ok: false, message: e.message };
}
