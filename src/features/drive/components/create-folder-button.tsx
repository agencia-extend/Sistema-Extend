"use client";

import { useState, useTransition } from "react";
import { FolderPlus, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createAllClientFolders, createClientDriveFolder } from "@/features/drive/actions";
import { handleResult } from "@/lib/action-feedback";

/**
 * Cria a pasta de um cliente no Drive (aba Arquivos) ou de todos os clientes ativos (Integrações). Para todos, o
 * servidor cria em lotes de uns 50 segundos; o botão segue sozinho até acabar, mostrando quantos faltam.
 */
export function CreateFolderButton({ clientId, label }: { clientId?: string; label: string }) {
  const [pending, run] = useTransition();
  const [rest, setRest] = useState<number | null>(null);
  const create = () =>
    run(async () => {
      if (clientId) return void handleResult(await createClientDriveFolder({ clientId }));
      let before = Infinity;
      for (let round = 0; round < 20; round++) {
        const res = await createAllClientFolders({});
        const left = res.ok ? ((res.data as { rest?: number } | null)?.rest ?? 0) : 0;
        // Falhou, terminou ou não andou (o Google limitou): mostra o resultado e para.
        if (!res.ok || left === 0 || left >= before) {
          setRest(null);
          return void handleResult(res);
        }
        before = left;
        setRest(left);
      }
      setRest(null);
    });
  return (
    <Button variant="outline" size="sm" disabled={pending} onClick={create}>
      {pending ? <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <FolderPlus aria-hidden="true" />}
      <span role={pending ? "status" : undefined}>{pending ? (rest ? `Criando… faltam ${rest}` : "Criando…") : label}</span>
    </Button>
  );
}
