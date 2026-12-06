import "server-only";
import { createClient } from "@/lib/supabase/server";

export type AccessPerson = { id: string; name: string; email: string; roles: string; clients: number; granted: string[] };
export type AccessAccount = { id: string; name: string; provider: "meta" | "google"; clientName: string | null; enabled: boolean };

/** Gestores que recebem contas e todas as contas da agência (quem libera também conecta, então vê todas). */
export async function getAdAccess(): Promise<{ people: AccessPerson[]; accounts: AccessAccount[] }> {
  const supabase = await createClient();
  const [people, accounts] = await Promise.all([
    supabase.rpc("ad_access_people"),
    supabase.from("ad_accounts").select("id, name, provider, is_enabled, clients(name)").not("client_id", "is", null).order("name"),
  ]);
  if (people.error) throw people.error;
  if (accounts.error) throw accounts.error;
  return {
    people: (people.data ?? []).map((p) => ({
      id: p.id, name: p.full_name, email: p.email, roles: p.roles ?? "", clients: p.clients ?? 0, granted: p.granted ?? [],
    })),
    accounts: (accounts.data ?? []).map((a) => {
      const client = (Array.isArray(a.clients) ? a.clients[0] : a.clients) as { name: string } | null;
      return { id: a.id, name: a.name, provider: a.provider as "meta" | "google", clientName: client?.name ?? null, enabled: a.is_enabled };
    }),
  };
}
