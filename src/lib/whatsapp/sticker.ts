import "server-only";
import sharp from "sharp";
import { STICKER_MAX_BYTES, STICKER_PX } from "@/domain/whatsapp/media";

/**
 * Foto (JPG, PNG ou WebP) vira figurinha do WhatsApp: WebP 512×512, a imagem inteira centralizada sobre fundo
 * transparente, abaixo de 1 MB (baixa a qualidade até caber).
 */
export async function toSticker(input: ArrayBuffer | Buffer): Promise<Buffer> {
  const base = sharp(Buffer.from(input as ArrayBuffer), { animated: false, limitInputPixels: 40_000_000 })
    .rotate()
    .resize(STICKER_PX, STICKER_PX, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } });
  for (const quality of [82, 65, 45]) {
    const out = await base.clone().webp({ quality, effort: 4 }).toBuffer();
    if (out.byteLength <= STICKER_MAX_BYTES) return out;
  }
  throw new Error("A imagem ficou grande demais para virar figurinha. Use uma imagem mais simples.");
}
