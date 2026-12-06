import "server-only";
import { DRIVE_ROOT_NAME, driveErrorMessage, driveName, driveQueryValue } from "@/domain/drive";
import { publicEnv } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { GoogleError } from "./google";
import { accessToken, markConnection, type StoredConnection } from "./store";

// Google Drive da agência (escopo drive.file: o sistema só enxerga o que ele mesmo criou).
// O arquivo vai do navegador direto para o Google (sessão de envio retomável); o servidor só abre a sessão,
// confere o arquivo no fim e libera o link para quem tiver o endereço.

const API = "https://www.googleapis.com/drive/v3";
const UPLOAD = "https://www.googleapis.com/upload/drive/v3/files";
const FOLDER = "application/vnd.google-apps.folder";

export class DriveError extends Error {
  reconnect: boolean;
  constructor(reason?: string, status?: number) {
    const m = driveErrorMessage(reason, status);
    super(m.message);
    this.reconnect = m.reconnect;
  }
}

export const driveFolderUrl = (id: string) => `https://drive.google.com/drive/folders/${id}`;

/** Conexão ativa do Drive da agência (ou null). */
export async function getDriveConnection(organizationId: string): Promise<StoredConnection | null> {
  const { data } = await createAdminClient()
    .from("integration_connections")
    .select("*")
    .eq("organization_id", organizationId)
    .eq("provider", "google")
    .eq("purpose", "drive")
    .eq("owner_kind", "agency")
    .maybeSingle();
  return (data as StoredConnection | null) ?? null;
}

/** Token do Drive; conexão expirada vira DriveError e fica marcada para reconectar. */
export async function driveToken(conn: StoredConnection): Promise<string> {
  try {
    return await accessToken(conn);
  } catch (e) {
    const err = e instanceof GoogleError ? new DriveError("invalid_grant") : new DriveError(undefined, 503);
    if (err.reconnect) await markConnection(conn.id, "expired", err.message);
    throw err;
  }
}

type DriveFailure = { error?: { code?: number; errors?: { reason?: string }[]; status?: string } };

async function request<T>(token: string, url: string, init: RequestInit = {}): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    let res: Response;
    try {
      res = await fetch(url, {
        ...init,
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init.headers ?? {}) },
        cache: "no-store",
        signal: AbortSignal.timeout(30_000),
      });
    } catch {
      throw new DriveError(undefined, 503);
    }
    if ((res.status === 429 || res.status >= 500) && attempt < 2) {
      await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
      continue;
    }
    if (res.status === 204) return undefined as T;
    const data = (await res.json().catch(() => ({}))) as T & DriveFailure;
    if (!res.ok) throw new DriveError(data.error?.errors?.[0]?.reason, res.status);
    return data;
  }
}

async function findFolder(token: string, name: string, parentId: string | null): Promise<string | null> {
  const q = [`mimeType='${FOLDER}'`, `name='${driveQueryValue(name)}'`, "trashed=false", parentId ? `'${parentId}' in parents` : "'root' in parents"].join(" and ");
  const d = await request<{ files?: { id: string }[] }>(token, `${API}/files?${new URLSearchParams({ q, fields: "files(id)", pageSize: "1", spaces: "drive" })}`);
  return d.files?.[0]?.id ?? null;
}

async function createFolder(token: string, name: string, parentId: string | null, appProperties?: Record<string, string>): Promise<string> {
  const d = await request<{ id: string }>(token, `${API}/files?fields=id`, {
    method: "POST",
    body: JSON.stringify({ name, mimeType: FOLDER, ...(parentId ? { parents: [parentId] } : {}), ...(appProperties ? { appProperties } : {}) }),
  });
  return d.id;
}

/** Pasta raiz "Sistema Extend" no Drive da agência: reaproveita a guardada ou a que o sistema já criou. */
export async function ensureRoot(conn: StoredConnection, token: string): Promise<string> {
  if (conn.resource_id) {
    try {
      const f = await request<{ id: string; trashed?: boolean }>(token, `${API}/files/${conn.resource_id}?fields=id,trashed`);
      if (!f.trashed) return f.id;
    } catch (e) {
      if (!(e instanceof DriveError) || e.reconnect) throw e;
    }
  }
  const id = (await findFolder(token, DRIVE_ROOT_NAME, null)) ?? (await createFolder(token, DRIVE_ROOT_NAME, null));
  await createAdminClient().from("integration_connections").update({ resource_id: id }).eq("id", conn.id);
  conn.resource_id = id;
  return id;
}

/**
 * Pasta do cliente e subpastas ("" → cliente; "Vídeos/2026-12" → tipo/mês). Usa o que está guardado em drive_folders;
 * se a pasta sumiu do Drive (apagada), cria de novo.
 */
export async function ensureClientFolder(conn: StoredConnection, token: string, client: { id: string; name: string }, path = ""): Promise<string> {
  const db = createAdminClient();
  const parts = path ? path.split("/") : [];
  const levels = ["", ...parts.map((_, i) => parts.slice(0, i + 1).join("/"))];
  const { data: saved } = await db.from("drive_folders").select("path, folder_id").eq("connection_id", conn.id).eq("client_id", client.id).in("path", levels);
  const known = new Map((saved ?? []).map((r) => [r.path, r.folder_id]));

  let parent = await ensureRoot(conn, token);
  for (const level of levels) {
    let id = known.get(level) ?? null;
    if (id) {
      const f = await request<{ trashed?: boolean }>(token, `${API}/files/${id}?fields=trashed`).catch((e: unknown) => {
        if (e instanceof DriveError && !e.reconnect) return { trashed: true };
        throw e;
      });
      if (f.trashed) id = null;
    }
    if (!id) {
      const name = level === "" ? driveName(client.name, "Cliente") : driveName(level.split("/").pop()!);
      id = (await findFolder(token, name, parent)) ?? (await createFolder(token, name, parent, level === "" ? { client_id: client.id } : undefined));
      await db.from("drive_folders").upsert(
        { organization_id: conn.organization_id, connection_id: conn.id, client_id: client.id, path: level, folder_id: id },
        { onConflict: "connection_id,client_id,path" },
      );
    }
    parent = id;
  }
  return parent;
}

/**
 * Abre a sessão de envio retomável. O Origin do sistema vai junto para o Google aceitar o envio direto do navegador
 * (CORS); o arquivo nasce com o cliente e a demanda em appProperties.
 */
export async function startResumableUpload(
  token: string,
  file: { name: string; mimeType: string; size: number; folderId: string; appProperties: Record<string, string> },
): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${UPLOAD}?uploadType=resumable&fields=id`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json; charset=UTF-8",
        "X-Upload-Content-Type": file.mimeType || "application/octet-stream",
        "X-Upload-Content-Length": String(file.size),
        Origin: publicEnv.NEXT_PUBLIC_SITE_URL,
      },
      body: JSON.stringify({ name: driveName(file.name, "arquivo"), parents: [file.folderId], appProperties: file.appProperties }),
      cache: "no-store",
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    throw new DriveError(undefined, 503);
  }
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as DriveFailure;
    throw new DriveError(data.error?.errors?.[0]?.reason, res.status);
  }
  const location = res.headers.get("location");
  if (!location?.startsWith("https://www.googleapis.com/upload/drive/")) throw new DriveError(undefined, 502);
  return location;
}

export type DriveFile = {
  id: string; name: string; mimeType: string; size?: string; webViewLink: string; thumbnailLink?: string;
  parents?: string[]; appProperties?: Record<string, string>; createdTime?: string; trashed?: boolean;
};
const FILE_FIELDS = "id,name,mimeType,size,webViewLink,thumbnailLink,parents,appProperties,createdTime,trashed";

export const getDriveFile = (token: string, id: string) => request<DriveFile>(token, `${API}/files/${id}?fields=${FILE_FIELDS}`);

/** Qualquer pessoa com o link vê (como a equipe já faz para o cliente baixar e para publicar no Instagram). */
export async function shareByLink(token: string, id: string) {
  await request(token, `${API}/files/${id}/permissions?fields=id`, { method: "POST", body: JSON.stringify({ role: "reader", type: "anyone" }) });
}

export async function trashDriveFile(token: string, id: string) {
  await request(token, `${API}/files/${id}?fields=id`, { method: "PATCH", body: JSON.stringify({ trashed: true }) });
}

/** Arquivos enviados pelo sistema para um cliente (mais recentes primeiro). */
export async function listClientFiles(token: string, clientId: string, pageSize = 100): Promise<DriveFile[]> {
  const q = `appProperties has { key='client_id' and value='${driveQueryValue(clientId)}' } and mimeType != '${FOLDER}' and trashed = false`;
  const d = await request<{ files?: DriveFile[] }>(token, `${API}/files?${new URLSearchParams({ q, fields: `files(${FILE_FIELDS})`, orderBy: "createdTime desc", pageSize: String(pageSize), spaces: "drive" })}`);
  return d.files ?? [];
}

/** Cliente novo: cria a pasta (e as de tipo) sem travar o cadastro; sem Drive conectado ou com falha, fica para o 1º envio. */
export async function ensureNewClientFolder(organizationId: string, clientId: string): Promise<void> {
  const conn = await getDriveConnection(organizationId);
  if (conn?.status !== "active") return;
  const { data: client } = await createAdminClient().from("clients").select("id, name").eq("id", clientId).maybeSingle();
  if (!client) return;
  try {
    const token = await driveToken(conn);
    for (const path of ["", "Vídeos", "Artes", "Posts"]) await ensureClientFolder(conn, token, client, path);
  } catch (e) {
    console.error("[drive] pasta do cliente novo", e instanceof Error ? e.message : e);
  }
}
