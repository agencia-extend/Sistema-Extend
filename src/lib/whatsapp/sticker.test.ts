import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { STICKER_MAX_BYTES } from "@/domain/whatsapp/media";
import { toSticker } from "./sticker";

describe("toSticker", () => {
  it("foto retangular vira WebP 512×512 com fundo transparente, abaixo de 1 MB", async () => {
    const photo = await sharp({ create: { width: 1200, height: 600, channels: 3, background: "#1570c4" } }).jpeg().toBuffer();
    const out = await toSticker(photo);
    const meta = await sharp(out).metadata();
    expect(meta.format).toBe("webp");
    expect([meta.width, meta.height]).toEqual([512, 512]);
    expect(meta.hasAlpha).toBe(true);
    expect(out.byteLength).toBeLessThanOrEqual(STICKER_MAX_BYTES);
  });

  it("arquivo que não é imagem dá erro", async () => {
    await expect(toSticker(Buffer.from("não é imagem"))).rejects.toThrow();
  });
});
