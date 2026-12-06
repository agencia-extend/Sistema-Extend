"use client";

import { useState, useTransition } from "react";
import { Copy, Link2, LoaderCircle, MessageCircle, X } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { formatDateTime } from "@/domain/shared/dates";
import { createClientConnectLink, revokeClientConnectLink, toggleClientAdAccount } from "@/features/integrations/actions";
import type { ClientConnectionData } from "@/features/integrations/queries";
import { handleResult } from "@/lib/action-feedback";
import { ConnectionPanel } from "./connection-panel";

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success("Link copiado.");
  } catch {
    toast.error("Não foi possível copiar. Selecione o link e copie.");
  }
}

const TEXT = {
  meta: {
    name: "Facebook",
    what: "Conecte a estrutura do cliente (BM, Facebook e Instagram dele). O sistema traz as contas de anúncio, as páginas e os Instagram do cliente: mostra os números, ajusta e cria campanhas e programa publicações, sempre com o acesso que o cliente autorizou.",
    who: "com o Facebook do cliente (ou de quem administra o BM dele)",
    ask: (client: string, url: string) => `Olá! Para a Agência Extend gerenciar os anúncios e as publicações de ${client}, autorize o acesso ao seu Facebook e Instagram neste link (vale 7 dias): ${url}`,
    pending: "Enquanto a Meta não aprova o app da Extend, só conecta quem estiver cadastrado no app (developers.facebook.com › app › Funções do app › Testadores). Depois da aprovação, qualquer cliente conecta.",
  },
  google: {
    name: "Google",
    what: "Conecte a conta Google que administra o Google Ads do cliente. O sistema traz as contas de anúncio dele: números, palavras-chave, termos de pesquisa, sugestões e ajustes de campanha.",
    who: "com o Google do cliente (a conta que administra o Google Ads dele)",
    ask: (client: string, url: string) => `Olá! Para a Agência Extend gerenciar os anúncios do Google de ${client}, autorize o acesso ao seu Google Ads neste link (vale 7 dias): ${url}`,
    pending: "Até o Google verificar o app da Extend, aparece o aviso “app não verificado”: clique em Avançado › Acessar hub.agenciaextend.com.br.",
  },
} as const;

/**
 * Conexão da estrutura do cliente numa plataforma (Meta ou Google): o gestor conecta entrando com a conta do cliente,
 * ou gera um link para o próprio cliente autorizar sem entrar no sistema. As contas encontradas já ficam com o cliente.
 */
export function ClientConnection({ clientId, clientName, data, canManage }: { clientId: string; clientName: string; data: ClientConnectionData; canManage: boolean }) {
  const [pending, run] = useTransition();
  const [url, setUrl] = useState<string | null>(null);
  const t = TEXT[data.provider];
  const connectHref = `/api/integracoes/${data.provider}/conectar?para=cliente&cliente=${clientId}`;
  const { connection, link, accounts } = data;

  const makeLink = () =>
    run(async () => {
      const res = await createClientConnectLink({ clientId, provider: data.provider });
      if (handleResult(res) && res.ok) setUrl((res.data as { url: string }).url);
    });

  if (!data.configured)
    return <p className="rounded-lg border bg-muted/40 p-3 text-sm text-muted-foreground">A conexão com o {t.name} ainda não está configurada no servidor. Fale com quem administra o sistema.</p>;

  return (
    <div className="grid gap-4">
      {connection ? (
        <div className="rounded-xl border bg-card p-4">
          {canManage ? (
            <ConnectionPanel conn={connection} title={`o ${t.name} de ${clientName}`} reconnectHref={connectHref} />
          ) : (
            <p className="text-sm">
              Conectado com <strong className="font-medium">{connection.accountName ?? `o ${t.name} do cliente`}</strong>
              {connection.expiresAt ? `, vale até ${formatDateTime(connection.expiresAt)}` : ""}.
            </p>
          )}
        </div>
      ) : (
        <div className="grid gap-3 rounded-xl border bg-card p-4">
          <p className="text-sm text-muted-foreground">{t.what}</p>
          {canManage && (
            <div className="flex flex-wrap gap-2">
              <Button onClick={makeLink} disabled={pending}>
                {pending ? <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Link2 aria-hidden="true" />}
                {pending ? "Gerando link…" : "Gerar link para o cliente"}
              </Button>
              <a href={connectHref} className={buttonVariants({ variant: "outline" })}>Conectar agora {t.who.split(" (")[0]}</a>
            </div>
          )}
          {canManage && (
            <p className="text-xs text-muted-foreground">“Conectar agora” abre o login neste navegador: se a sua conta estiver aberta, saia dela antes e entre {t.who}.</p>
          )}
        </div>
      )}

      {canManage && !data.appLive && <p className="rounded-lg border border-warning/30 bg-warning-soft px-3 py-2 text-sm text-warning">{t.pending}</p>}
      {canManage && data.provider === "google" && !connection && <p className="text-xs text-muted-foreground">{t.pending}</p>}

      {canManage && url && (
        <div className="grid gap-2 rounded-xl border border-primary/30 bg-primary/5 p-4">
          <p className="text-sm font-medium">Link para {clientName} (vale 7 dias, uma autorização)</p>
          <output aria-label={`Link do ${t.name} para o cliente`} className="rounded-md bg-background px-2 py-1.5 text-xs break-all">{url}</output>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => copy(url)}><Copy aria-hidden="true" /> Copiar link</Button>
            <a href={`https://wa.me/?text=${encodeURIComponent(t.ask(clientName, url))}`} target="_blank" rel="noopener noreferrer" className={buttonVariants({ size: "sm", variant: "outline" })}>
              <MessageCircle aria-hidden="true" /> Enviar no WhatsApp
            </a>
          </div>
          <p className="text-xs text-muted-foreground">Por segurança o link só aparece agora. Se perder, gere outro (o anterior deixa de valer).</p>
        </div>
      )}

      {canManage && link && !url && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm">
          <span>Link enviado em {formatDateTime(link.createdAt)}, aguardando o cliente (vale até {formatDateTime(link.expiresAt)}).</span>
          <span className="flex gap-1">
            <Button size="sm" variant="ghost" onClick={makeLink} disabled={pending}>Gerar outro</Button>
            <ConfirmDialog
              trigger={<Button size="sm" variant="ghost" className="text-danger" aria-label={`Cancelar o link do ${t.name}`}><X aria-hidden="true" /> Cancelar</Button>}
              title="Cancelar o link?"
              description="O cliente não consegue mais autorizar por ele. Você pode gerar outro quando quiser."
              confirmLabel="Cancelar link"
              onConfirm={async () => handleResult(await revokeClientConnectLink({ id: link.id, clientId }))}
            />
          </span>
        </div>
      )}

      {accounts.length > 0 && (
        <ul className="divide-y rounded-xl border bg-card" aria-label={`Contas de anúncio do cliente no ${t.name}`}>
          {accounts.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div className="grid min-w-0">
                <span className="text-sm font-medium break-words">{a.name}</span>
                <span className="text-xs text-muted-foreground">
                  {a.externalId}{a.statusLabel ? ` · ${a.statusLabel}` : ""}{a.viaThis ? ` · pela conexão do cliente` : " · pela conexão da agência"}
                </span>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <Switch
                  checked={a.isEnabled}
                  disabled={!canManage || pending}
                  onCheckedChange={(v) => run(async () => void handleResult(await toggleClientAdAccount({ id: a.id, clientId, enabled: v })))}
                  aria-label={`Incluir a conta ${a.name} no sistema`}
                />
                Entra no sistema
              </label>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
