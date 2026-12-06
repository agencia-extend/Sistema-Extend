"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { checkUpload, kindFolder, monthFolder } from "@/domain/drive";
import { fail, ok } from "@/domain/shared/result";
import { defineAction } from "@/lib/actions";
import {
  DriveError, driveFolderUrl, driveToken, ensureClientFolder, getDriveConnection, getDriveFile, shareByLink, startResumableUpload, trashDriveFile,
} from "@/lib/integrations/drive";
import { markConnection, type StoredConnection } from "@/lib/integrations/store";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

// RF-ARQ-01/02: pasta do cliente no Drive da agência e envio de arquivos pelo card.

const uuid = z.uuid("Identificador inválido.");
const NOT_CONNECTED = "Conecte o Google Drive da agência em Configurações › Integrações.";

async function activeConnection(organizationId: string): Promise<StoredConnection | string> {
  const conn = await getDriveConnection(organizationId);
  if (!conn) return NOT_CONNECTED;
  if (conn.status !== "active") return conn.last_error || "A conexão com o Google Drive precisa ser refeita em Configurações › Integrações.";
  return conn;
}

/** Erro do Drive → mensagem; o que não é do Drive vai para os logs e volta como falha genérica. */
async function driveFailure(conn: StoredConnection | null, e: unknown) {
  if (e instanceof DriveError) {
    if (conn && e.reconnect) await markConnection(conn.id, "expired", e.message);
    return fail("network", e.message);
  }
  console.error("[drive]", e instanceof Error ? e.message : e);
  return fail("unknown", "Não foi possível falar com o Google Drive agora. Tente de novo em instantes.");
}

const startSchema = z.object({
  taskId: uuid,
  name: z.string().trim().min(1, "Arquivo sem nome.").max(250),
  mimeType: z.string().max(200),
  size: z.number().int().nonnegative(),
});

/** Abre o envio direto para o Drive: pasta Cliente/Tipo/Mês e a sessão do Google. Quem vê a demanda pode anexar. */
export const startDriveUpload = defineAction({ schema: startSchema }, async ({ taskId, name, mimeType, size }, { user }) => {
  const problem = checkUpload({ name, size, type: mimeType });
  if (problem) return fail("validation", problem);
  const supabase = await createClient();
  const { data: task } = await supabase.from("tasks").select("id, type, client_id, clients(id, name)").eq("id", taskId).is("deleted_at", null).maybeSingle();
  if (!task) return fail("not_found", "Demanda não encontrada.");
  const client = (Array.isArray(task.clients) ? task.clients[0] : task.clients) as { id: string; name: string } | null;
  if (!client) return fail("business_rule", "Ligue a demanda a um cliente para enviar ao Drive (o arquivo vai para a pasta dele).");
  const conn = await activeConnection(user.organizationId);
  if (typeof conn === "string") return fail("business_rule", conn);
  try {
    const token = await driveToken(conn);
    const folderId = await ensureClientFolder(conn, token, client, `${kindFolder(task.type)}/${monthFolder(new Date())}`);
    const uploadUrl = await startResumableUpload(token, {
      name, mimeType, size, folderId,
      appProperties: { client_id: client.id, task_id: taskId, uploaded_by: user.id },
    });
    return ok({ uploadUrl });
  } catch (e) {
    return driveFailure(conn, e);
  }
});

const finishSchema = z.object({ taskId: uuid, fileId: z.string().regex(/^[A-Za-z0-9_-]{10,100}$/, "Arquivo inválido.") });

/** Fim do envio: confere que o arquivo é desta demanda, libera o link e anexa ao card. */
export const finishDriveUpload = defineAction({ schema: finishSchema }, async ({ taskId, fileId }, { user }) => {
  const conn = await activeConnection(user.organizationId);
  if (typeof conn === "string") return fail("business_rule", conn);
  let token: string;
  let file: Awaited<ReturnType<typeof getDriveFile>>;
  try {
    token = await driveToken(conn);
    file = await getDriveFile(token, fileId);
    if (file.trashed || file.appProperties?.task_id !== taskId || file.appProperties?.uploaded_by !== user.id) {
      return fail("forbidden", "Este arquivo não foi enviado para esta demanda.");
    }
    await shareByLink(token, fileId);
  } catch (e) {
    return driveFailure(conn, e);
  }
  const supabase = await createClient();
  const { error } = await supabase.from("task_attachments").insert({
    task_id: taskId, kind: "link", name: file.name.slice(0, 200), url: file.webViewLink, drive_file_id: file.id,
    mime_type: file.mimeType || null, size_bytes: file.size ? Number(file.size) : null, uploaded_by: user.id,
  });
  if (error) {
    await trashDriveFile(token, fileId).catch(() => null);
    return fail("forbidden", "Não foi possível anexar o arquivo a esta demanda.");
  }
  revalidatePath("/tarefas");
  revalidatePath(`/tarefas/${taskId}`);
  return ok(null, "Arquivo enviado para o Drive e anexado.");
});

/** Cria (ou confere) a pasta do cliente no Drive e as subpastas de tipo. */
export const createClientDriveFolder = defineAction({ schema: z.object({ clientId: uuid }), permission: "clients.read" }, async ({ clientId }, { user }) => {
  const supabase = await createClient();
  const { data: client } = await supabase.from("clients").select("id, name").eq("id", clientId).is("deleted_at", null).maybeSingle();
  if (!client) return fail("not_found", "Cliente não encontrado.");
  const conn = await activeConnection(user.organizationId);
  if (typeof conn === "string") return fail("business_rule", conn);
  try {
    const token = await driveToken(conn);
    const id = await ensureClientFolder(conn, token, client);
    for (const kind of ["Vídeos", "Artes", "Posts"]) await ensureClientFolder(conn, token, client, kind);
    revalidatePath(`/clientes/${clientId}/arquivos`);
    return ok({ url: driveFolderUrl(id) }, "Pasta do cliente pronta no Drive.");
  } catch (e) {
    return driveFailure(conn, e);
  }
});

/** Pastas de todos os clientes ativos e em onboarding (Configurações › Integrações). Para em ~50 s; chamar de novo continua. */
export const createAllClientFolders = defineAction({ schema: z.object({}), permission: "integrations.manage" }, async (_, { user }) => {
  const conn = await activeConnection(user.organizationId);
  if (typeof conn === "string") return fail("business_rule", conn);
  const db = createAdminClient();
  const { data: clients } = await db.from("clients").select("id, name").eq("organization_id", user.organizationId).in("status", ["ativo", "onboarding"]).is("deleted_at", null).order("name");
  const { data: done } = await db.from("drive_folders").select("client_id").eq("connection_id", conn.id).eq("path", "");
  const have = new Set((done ?? []).map((r) => r.client_id));
  const pending = (clients ?? []).filter((c) => !have.has(c.id));
  const deadline = Date.now() + 50_000;
  let created = 0;
  try {
    const token = await driveToken(conn);
    for (const c of pending) {
      if (Date.now() > deadline) break;
      await ensureClientFolder(conn, token, c);
      for (const kind of ["Vídeos", "Artes", "Posts"]) await ensureClientFolder(conn, token, c, kind);
      created++;
    }
  } catch (e) {
    if (created === 0) return driveFailure(conn, e);
  }
  revalidatePath("/configuracoes/integracoes");
  const rest = pending.length - created;
  if (!pending.length) return ok({ rest: 0 }, "Todos os clientes ativos já têm pasta no Drive.");
  return ok({ rest }, rest ? `${created} pasta(s) criada(s); faltam ${rest}. Clique de novo para continuar.` : `${created} pasta(s) criada(s) no Drive.`);
});
