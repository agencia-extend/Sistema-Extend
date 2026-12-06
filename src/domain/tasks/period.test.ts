import { describe, expect, it } from "vitest";
import { parsePeriod } from "./period";

const now = new Date("2026-12-06T15:00:00Z"); // 06/12 12:00 em São Paulo

describe("período dos painéis (RF-DSH-03)", () => {
  it("sem período não filtra", () => {
    expect(parsePeriod({}, now)).toEqual({ key: "", de: "", ate: "" });
    expect(parsePeriod({ periodo: "qualquer" }, now).key).toBe("");
  });

  it("7 dias conta a partir de agora", () => {
    const p = parsePeriod({ periodo: "7" }, now);
    expect(p.sinceIso).toBe("2026-11-29T15:00:00.000Z");
    expect(p.untilIso).toBeUndefined();
  });

  it("personalizado vai da meia-noite do início à meia-noite depois do fim, em São Paulo", () => {
    const p = parsePeriod({ periodo: "personalizado", de: "2026-11-01", ate: "2026-11-30" }, now);
    expect(p.error).toBeUndefined();
    expect(p.sinceIso).toBe("2026-11-01T03:00:00.000Z");
    expect(p.untilIso).toBe("2026-12-01T03:00:00.000Z");
  });

  it("um dia só vale o dia inteiro", () => {
    const p = parsePeriod({ periodo: "personalizado", de: "2026-12-06", ate: "2026-12-06" }, now);
    expect([p.sinceIso, p.untilIso]).toEqual(["2026-12-06T03:00:00.000Z", "2026-12-07T03:00:00.000Z"]);
  });

  it("sem data final usa hoje", () => {
    expect(parsePeriod({ periodo: "personalizado", de: "2026-12-01" }, now).ate).toBe("2026-12-06");
  });

  it.each([
    [{ de: "" }, "Escolha a data inicial."],
    [{ de: "2026-02-30", ate: "2026-03-01" }, "Data inválida. Use o calendário para escolher."],
    [{ de: "2026-12-05", ate: "2026-12-01" }, "A data inicial é depois da final."],
    [{ de: "2025-01-01", ate: "2026-12-01" }, "Escolha no máximo 1 ano."],
  ])("recusa %o com mensagem clara", (dates, message) => {
    const p = parsePeriod({ periodo: "personalizado", ...dates }, now);
    expect(p.error).toBe(message);
    expect(p.sinceIso).toBeUndefined();
  });
});
