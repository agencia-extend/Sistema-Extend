import { describe, expect, it } from "vitest";
import { baseMime, checkOutgoingMedia, checkStickerSource, extensionOf, incomingPath, isOutgoingPath, mediaView, outgoingPath, safeFileName, SERVABLE_MIME } from "./media";

const MB = 1024 * 1024;
const ORG = "0b9c3c2e-6f1e-4a37-9d1a-1a2b3c4d5e6f";

describe("checkOutgoingMedia", () => {
  it("aceita foto, vídeo, áudio gravado e documento", () => {
    expect(checkOutgoingMedia({ mime: "image/jpeg", size: MB })).toEqual({ ok: true, kind: "image" });
    expect(checkOutgoingMedia({ mime: "video/mp4", size: 10 * MB })).toEqual({ ok: true, kind: "video" });
    expect(checkOutgoingMedia({ mime: "audio/webm;codecs=opus", size: 200_000 })).toEqual({ ok: true, kind: "audio" });
    expect(checkOutgoingMedia({ mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", size: MB })).toEqual({ ok: true, kind: "document" });
  });
  it("recusa tipo estranho, vazio e grande demais, dizendo o que fazer", () => {
    expect(checkOutgoingMedia({ mime: "application/x-msdownload", size: MB })).toMatchObject({ ok: false });
    expect(checkOutgoingMedia({ mime: "image/png", size: 0 })).toEqual({ ok: false, message: "O arquivo está vazio." });
    expect(checkOutgoingMedia({ mime: "image/png", size: 6 * MB })).toEqual({ ok: false, message: "O arquivo passa do limite de 5 MB para este tipo. Envie um arquivo menor." });
  });
});

describe("como mostrar", () => {
  it("imagem, áudio, vídeo ou arquivo", () => {
    expect(mediaView("image/jpeg")).toBe("image");
    expect(mediaView("image/webp")).toBe("sticker");
    expect(mediaView("audio/ogg; codecs=opus")).toBe("audio");
    expect(mediaView("video/mp4")).toBe("video");
    expect(mediaView("application/pdf")).toBe("file");
    expect(mediaView(null)).toBe("file");
  });
  it("só serve tipos conhecidos", () => {
    expect(SERVABLE_MIME.test("image/png")).toBe(true);
    expect(SERVABLE_MIME.test("text/html")).toBe(false);
    expect(SERVABLE_MIME.test("image/svg+xml")).toBe(false);
  });
  it("nome e extensão seguros", () => {
    expect(safeFileName('relatório "final".pdf')).toBe("relatório _final_.pdf");
    expect(safeFileName(null)).toBe("arquivo");
    expect(extensionOf("audio/ogg; codecs=opus")).toBe("ogg");
    expect(baseMime("Audio/OGG; codecs=opus")).toBe("audio/ogg");
  });
});

describe("caminhos", () => {
  it("enviado: só o formato do sistema e da própria organização", () => {
    const p = outgoingPath(ORG, "11111111-2222-4333-8444-555555555555");
    expect(isOutgoingPath(p, ORG)).toBe(true);
    expect(isOutgoingPath(p.replace(ORG, "outra"), ORG)).toBe(false);
    expect(isOutgoingPath(`${ORG}/enviados/../segredo`, ORG)).toBe(false);
  });
  it("recebido: id da mensagem sem caracteres especiais", () => {
    expect(incomingPath(ORG, "c1", "false_5511@c.us_3EB0")).toBe(`${ORG}/c1/false_5511_c_us_3EB0`);
  });
});

describe("figurinha", () => {
  it("aceita JPG, PNG e WebP até 5 MB e recusa o resto", () => {
    expect(checkStickerSource({ mime: "image/png", size: 1000 })).toEqual({ ok: true });
    expect(checkStickerSource({ mime: "image/webp", size: 1000 })).toEqual({ ok: true });
    expect(checkStickerSource({ mime: "image/gif", size: 1000 }).ok).toBe(false);
    expect(checkStickerSource({ mime: "image/jpeg", size: 6 * 1024 * 1024 }).ok).toBe(false);
    expect(checkStickerSource({ mime: "image/jpeg", size: 0 }).ok).toBe(false);
  });
});

describe("byteRange", () => {
  it("lê os pedidos de pedaço do arquivo", async () => {
    const { byteRange } = await import("./media");
    expect(byteRange(null, 100)).toBeNull();
    expect(byteRange("bytes=0-", 100)).toEqual({ start: 0, end: 99 });
    expect(byteRange("bytes=10-19", 100)).toEqual({ start: 10, end: 19 });
    expect(byteRange("bytes=90-500", 100)).toEqual({ start: 90, end: 99 });
    expect(byteRange("bytes=-10", 100)).toEqual({ start: 90, end: 99 });
    expect(byteRange("bytes=100-", 100)).toBe("invalid");
    expect(byteRange("bytes=20-10", 100)).toBe("invalid");
    expect(byteRange("items=0-1", 100)).toBeNull();
  });
});
