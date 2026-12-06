import type { Metadata } from "next";
import Link from "next/link";
import { KeyRound } from "lucide-react";
import { PageBody, PageHeader } from "@/components/app/page-header";
import { EmptyState } from "@/components/app/states";
import { Button } from "@/components/ui/button";
import { AccessDialog } from "@/features/ads/components/access-dialog";
import { getAdAccess } from "@/features/ads/access-queries";
import { requirePermission } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Acesso às contas" };

/** RF-PER-06: o gerente de tráfego libera contas de anúncio para os outros gestores. */
export default async function AcessoContasPage() {
  const me = await requirePermission("ads.access.manage");
  const { people, accounts } = await getAdAccess();
  const names = new Map(accounts.map((a) => [a.id, a.name]));

  return (
    <>
      <PageHeader
        title="Acesso às contas"
        description="Libere contas de anúncio para os gestores de tráfego. Cada gestor já vê as contas dos clientes em que está na equipe; aqui você libera outras."
      />
      <PageBody className="grid max-w-3xl gap-4">
        {people.length === 0 ? (
          <EmptyState
            icon={KeyRound}
            title="Nenhum gestor para liberar contas"
            description="Aparecem aqui as pessoas com o papel Gestor de tráfego. Convide ou mude o papel em Configurações › Usuários."
            action={me.permissions["users.manage"] ? <Button asChild variant="outline" size="sm"><Link href="/configuracoes/usuarios">Abrir Usuários</Link></Button> : null}
          />
        ) : accounts.length === 0 ? (
          <EmptyState
            icon={KeyRound}
            title="Nenhuma conta ligada a cliente"
            description="Ligue as contas de anúncio aos clientes em Configurações › Integrações para poder liberá-las."
            action={<Button asChild variant="outline" size="sm"><Link href="/configuracoes/integracoes">Abrir Integrações</Link></Button>}
          />
        ) : (
          <ul className="divide-y overflow-hidden rounded-xl border bg-card">
            {people.map((p) => {
              const granted = p.granted.map((id) => names.get(id)).filter((n): n is string => Boolean(n)).sort((a, b) => a.localeCompare(b, "pt-BR"));
              return (
                <li key={p.id} className="grid gap-3 p-4 sm:grid-cols-[1fr_auto] sm:items-start">
                  <div className="min-w-0">
                    <p className="font-medium wrap-break-word">{p.name}</p>
                    <p className="truncate text-sm text-muted-foreground">
                      {p.roles || "Sem papel"}, {p.clients === 1 ? "1 cliente na equipe" : `${p.clients} clientes na equipe`}
                    </p>
                    <p className="mt-2 text-sm wrap-break-word">
                      {granted.length === 0 ? (
                        <span className="text-muted-foreground">Nenhuma conta liberada além dos clientes da equipe.</span>
                      ) : (
                        <>
                          <span className="text-muted-foreground">{granted.length === 1 ? "Conta liberada: " : `${granted.length} contas liberadas: `}</span>
                          {granted.join(", ")}
                        </>
                      )}
                    </p>
                  </div>
                  <AccessDialog person={p} accounts={accounts} />
                </li>
              );
            })}
          </ul>
        )}
      </PageBody>
    </>
  );
}
