import type { ClientConnectionData, ClientPlatform } from "@/features/integrations/queries";
import { ClientConnection } from "./client-connection";

const TITLE: Record<ClientPlatform, string> = { meta: "Facebook e Instagram", google: "Google Ads" };

/**
 * Conectar a estrutura do cliente na própria tela de anúncios: para cada plataforma que ainda não tem conta ligada,
 * "Gerar link para o cliente" (ele autoriza sem entrar no sistema) ou "Conectar agora". As contas encontradas já ficam
 * com o cliente e os números chegam na sincronização seguinte.
 */
export function ClientAdsConnect({ clientId, clientName, connections, platforms, canManage, title, description }: {
  clientId: string;
  clientName: string;
  connections: Record<ClientPlatform, ClientConnectionData>;
  platforms: ClientPlatform[];
  canManage: boolean;
  title: string;
  description: string;
}) {
  if (!platforms.length) return null;
  return (
    <section aria-labelledby="conectar-cliente" className="grid gap-3">
      <div className="grid gap-1">
        <h2 id="conectar-cliente" className="text-base font-semibold">{title}</h2>
        <p className="max-w-prose text-sm text-muted-foreground">{description}</p>
      </div>
      <div className={platforms.length > 1 ? "grid gap-6 lg:grid-cols-2" : "grid max-w-2xl gap-6"}>
        {platforms.map((p) => (
          <section key={p} aria-labelledby={`conectar-${p}`} className="grid content-start gap-2">
            <h3 id={`conectar-${p}`} className="text-sm font-semibold">{TITLE[p]}</h3>
            <ClientConnection clientId={clientId} clientName={clientName} data={connections[p]} canManage={canManage} />
          </section>
        ))}
      </div>
    </section>
  );
}
