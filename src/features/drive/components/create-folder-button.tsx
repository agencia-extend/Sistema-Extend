"use client";

import { useTransition } from "react";
import { FolderPlus, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createAllClientFolders, createClientDriveFolder } from "@/features/drive/actions";
import { handleResult } from "@/lib/action-feedback";

/** Cria a pasta de um cliente no Drive (aba Arquivos) ou de todos os clientes ativos (Integrações). */
export function CreateFolderButton({ clientId, label }: { clientId?: string; label: string }) {
  const [pending, run] = useTransition();
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() => run(async () => void handleResult(clientId ? await createClientDriveFolder({ clientId }) : await createAllClientFolders({})))}
    >
      {pending ? <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <FolderPlus aria-hidden="true" />}
      {pending ? "Criando…" : label}
    </Button>
  );
}
