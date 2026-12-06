import "server-only";
import { cache } from "react";
import { DriveError, driveFolderUrl, driveToken, getDriveConnection, listClientFiles, type DriveFile } from "@/lib/integrations/drive";
import { createClient } from "@/lib/supabase/server";

/** Drive da agência conectado e ativo (qualquer pessoa da equipe pode enviar pelo card; o token fica no servidor). */
export const driveReady = cache(async (organizationId: string): Promise<boolean> => {
  const conn = await getDriveConnection(organizationId);
  return conn?.status === "active";
});

export type ClientDrive =
  | { state: "off" }
  | { state: "no-folder" }
  | { state: "ok"; folderUrl: string; files: DriveFile[] }
  | { state: "error"; folderUrl: string | null; message: string };

/** Aba Arquivos: pasta do cliente no Drive e os arquivos que o sistema enviou para ele. */
export async function getClientDrive(organizationId: string, clientId: string): Promise<ClientDrive> {
  const conn = await getDriveConnection(organizationId);
  if (conn?.status !== "active") return { state: "off" };
  const supabase = await createClient();
  const { data: folderId } = await supabase.rpc("client_drive_folder", { p_client: clientId });
  if (!folderId) return { state: "no-folder" };
  const folderUrl = driveFolderUrl(folderId as string);
  try {
    const files = await listClientFiles(await driveToken(conn), clientId, 30);
    return { state: "ok", folderUrl, files };
  } catch (e) {
    return { state: "error", folderUrl, message: e instanceof DriveError ? e.message : "Não foi possível ler o Drive agora." };
  }
}
