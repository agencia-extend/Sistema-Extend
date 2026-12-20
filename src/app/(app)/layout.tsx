import type { ReactNode } from "react";
import { AppShell } from "@/components/app/app-shell";
import { requireUser } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";
import { visibleNavGroups, visibleSettingsPages } from "@/config/navigation";
import { myRunningTimer } from "@/features/tasks/queries";
import { PAGE_TOURS, seenToursFrom } from "@/features/tour/tours";
import { buildRoleTour } from "@/features/tour/role-tours";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const supabase = await createClient();
  const [{ count }, timer, prefs] = await Promise.all([
    supabase.from("notifications").select("id", { count: "exact", head: true }).is("read_at", null),
    myRunningTimer(user.id),
    supabase.from("profiles").select("preferences").eq("id", user.id).maybeSingle(),
  ]);

  const groups = visibleNavGroups(user.permissions);
  const roleTour = buildRoleTour(user.roles.map((r) => r.key), user.permissions);
  const settings = visibleSettingsPages(user.permissions);
  const searchPages = [
    ...groups.flatMap((g) => g.items.map((i) => ({ href: i.href, label: i.label }))),
    ...settings.map((s) => ({ href: s.href, label: `Configurações: ${s.label}` })),
  ];

  return (
    <AppShell
      user={{
        id: user.id,
        name: user.fullName,
        email: user.email,
        roleName: user.roles.map((r) => r.name).join(", ") || "Sem papel",
        orgId: user.organizationId,
        canManageUsers: Boolean(user.permissions["users.manage"]),
      }}
      groups={groups}
      showSettings
      searchPages={searchPages}
      unread={count ?? 0}
      timer={timer}
      // Sem a leitura (erro de rede), trata como tudo visto: melhor não abrir tour do que abrir toda hora.
      seenTours={prefs.error ? [roleTour.id, ...PAGE_TOURS.map((t) => t.id)] : seenToursFrom(prefs.data?.preferences)}
      roleTour={roleTour}
    >
      {children}
    </AppShell>
  );
}
