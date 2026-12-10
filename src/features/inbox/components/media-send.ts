"use client";

import { checkOutgoingMedia, checkStickerSource } from "@/domain/whatsapp/media";
import { prepareMediaUpload, sendMediaMessage, sendSticker } from "@/features/inbox/actions";
import { createClient } from "@/lib/supabase/client";

/** Sobe o arquivo direto do navegador para o armazenamento privado. Devolve o caminho ou a mensagem de erro. */
async function upload(conversationId: string, blob: Blob, sticker: boolean): Promise<{ path: string } | { error: string }> {
  const mime = blob.type || "application/octet-stream";
  const prep = await prepareMediaUpload({ id: conversationId, mime, size: blob.size, sticker });
  if (!prep.ok) return { error: prep.message ?? "Não foi possível preparar o envio." };
  const { path, token } = prep.data as { path: string; token: string };
  const up = await createClient().storage.from("whatsapp-midia").uploadToSignedUrl(path, token, blob, { contentType: mime });
  if (up.error) return { error: "O arquivo não subiu. Confira a internet e tente de novo." };
  return { path };
}

/** Envia foto, vídeo, áudio ou documento. Devolve a mensagem de erro, ou null. */
export async function sendFile(conversationId: string, blob: Blob, name: string, caption: string): Promise<string | null> {
  const mime = blob.type || "application/octet-stream";
  const check = checkOutgoingMedia({ mime, size: blob.size });
  if (!check.ok) return check.message;
  const up = await upload(conversationId, blob, false);
  if ("error" in up) return up.error;
  const res = await sendMediaMessage({ id: conversationId, path: up.path, mime, size: blob.size, name, caption });
  return res.ok ? null : (res.message ?? "O WhatsApp não aceitou o arquivo.");
}

/** Transforma a imagem em figurinha no servidor e envia. Devolve a mensagem de erro, ou null. */
export async function createAndSendSticker(conversationId: string, file: File): Promise<string | null> {
  const check = checkStickerSource({ mime: file.type, size: file.size });
  if (!check.ok) return check.message;
  const up = await upload(conversationId, file, true);
  if ("error" in up) return up.error;
  const res = await sendSticker({ id: conversationId, path: up.path, mime: file.type, size: file.size });
  return res.ok ? null : (res.message ?? "O WhatsApp não aceitou a figurinha.");
}

/** Reenvia uma figurinha que já está nas conversas. */
export async function resendSticker(conversationId: string, messageId: string): Promise<string | null> {
  const res = await sendSticker({ id: conversationId, messageId });
  return res.ok ? null : (res.message ?? "O WhatsApp não aceitou a figurinha.");
}
