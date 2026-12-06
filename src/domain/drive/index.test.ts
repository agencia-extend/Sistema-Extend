import { describe, expect, it } from "vitest";
import { checkUpload, driveErrorMessage, driveName, driveQueryValue, formatBytes, kindFolder, monthFolder } from "./index";

describe("Google Drive (RF-ARQ-01/02)", () => {
  it("pasta do tipo da demanda", () => {
    expect(kindFolder("video")).toBe("Vídeos");
    expect(kindFolder("gravacao")).toBe("Vídeos");
    expect(kindFolder("design")).toBe("Artes");
    expect(kindFolder("conteudo")).toBe("Posts");
    expect(kindFolder("geral")).toBe("Outros");
    expect(kindFolder(null)).toBe("Outros");
  });

  it("mês no fuso de São Paulo", () => {
    expect(monthFolder(new Date("2026-12-01T02:00:00Z"))).toBe("2026-11");
    expect(monthFolder(new Date("2026-12-01T03:00:00Z"))).toBe("2026-12");
  });

  it("nome limpo para o Drive", () => {
    expect(driveName("  Cliente / Filial\\Centro  ")).toBe("Cliente Filial Centro");
    expect(driveName("   ")).toBe("Sem nome");
    expect(driveName("x".repeat(200))).toHaveLength(120);
  });

  it("escapa aspas na busca", () => {
    expect(driveQueryValue("D'Ávila")).toBe("D\\'Ávila");
  });

  it("aceita vídeo, imagem e projeto; recusa vazio, grande e tipo estranho", () => {
    expect(checkUpload({ name: "v.mp4", size: 300 * 1024 ** 2, type: "video/mp4" })).toBeNull();
    expect(checkUpload({ name: "arte.psd", size: 10, type: "" })).toBeNull();
    expect(checkUpload({ name: "a.png", size: 0, type: "image/png" })).toBe("O arquivo está vazio.");
    expect(checkUpload({ name: "v.mp4", size: 6 * 1024 ** 3, type: "video/mp4" })).toMatch(/5 GB/);
    expect(checkUpload({ name: "x.exe", size: 10, type: "application/x-msdownload" })).toMatch(/não aceito/);
  });

  it("erros do Drive em português e quando reconectar", () => {
    expect(driveErrorMessage("storageQuotaExceeded")).toEqual({ message: expect.stringMatching(/cheio/), reconnect: false });
    expect(driveErrorMessage("invalid_grant").reconnect).toBe(true);
    expect(driveErrorMessage(undefined, 401).reconnect).toBe(true);
    expect(driveErrorMessage("accessNotConfigured").message).toMatch(/não está ativada/);
    expect(driveErrorMessage(undefined, 500).message).toMatch(/não respondeu/);
  });

  it("tamanho legível", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(1.5 * 1024 ** 3)).toBe("1,5 GB");
  });
});
