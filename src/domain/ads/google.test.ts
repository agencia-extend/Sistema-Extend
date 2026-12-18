import { describe, expect, it } from "vitest";
import { googleAdStatus, googleCampaignDate, googleInsight, googleObjective, googleStatus, microsToCents, keywordMetrics, keywordKpis, mergeSearchTerms, cleanKeyword } from "./google";
import { kpis, resultKind } from "./index";

describe("Google Ads → tabelas do sistema", () => {
  it("converte micros em centavos", () => {
    expect(microsToCents("12345678")).toBe(1235);
    expect(microsToCents(0)).toBe(0);
    expect(microsToCents(null)).toBeNull();
    expect(microsToCents("abc")).toBeNull();
  });

  it("traduz a situação para a da Meta e marca reprovação", () => {
    expect(googleStatus("ENABLED")).toBe("ACTIVE");
    expect(googleStatus("PAUSED")).toBe("PAUSED");
    expect(googleStatus("REMOVED")).toBe("DELETED");
    expect(googleAdStatus("ENABLED", "DISAPPROVED")).toBe("DISAPPROVED");
    expect(googleAdStatus("ENABLED", "APPROVED")).toBe("ACTIVE");
  });

  it("números do dia: custo, cliques como cliques no link, conversões como resultado", () => {
    const m = googleInsight({ costMicros: "25500000", impressions: "1000", clicks: "40", conversions: 3.6, conversionsValue: 1500.5 });
    expect(m).toMatchObject({ spend_cents: 2550, impressions: 1000, clicks: 40, link_clicks: 40, leads: 4, purchase_value_cents: 150050 });
  });

  it("resultado da campanha do Google: conversão, senão clique", () => {
    const obj = googleObjective("SEARCH");
    expect(obj).toBe("GOOGLE_SEARCH");
    expect(resultKind(obj, { leads: 5 })).toBe("leads");
    expect(resultKind(obj, { leads: 0 })).toBe("link_clicks");
    const t = { spend_cents: 10000, impressions: 2000, reach: 0, clicks: 50, link_clicks: 50, leads: 4, messages: 0, purchases: 0, purchase_value_cents: 40000, landing_page_views: 0, video_views: 0, thruplays: 0 };
    const k = kpis(t as never, resultKind(obj, t));
    expect(k.costPerResultCents).toBe(2500);
    expect(k.roas).toBe(4);
  });
});

describe("palavras-chave e termos (RF-ADS-08)", () => {
  it("métricas e indicadores", () => {
    const m = keywordMetrics({ costMicros: "12500000", impressions: "1000", clicks: "50", conversions: "2.5" });
    expect(m).toEqual({ impressions: 1000, clicks: 50, costCents: 1250, conversions: 2.5 });
    expect(keywordKpis(m)).toEqual({ ctr: 5, cpcCents: 25, cpaCents: 500 });
    expect(keywordKpis({ impressions: 0, clicks: 0, costCents: 0, conversions: 0 })).toEqual({ ctr: null, cpcCents: null, cpaCents: null });
  });

  it("soma o mesmo termo do mesmo grupo e ordena por impressões", () => {
    const rows = [
      { term: "dentista", adGroupId: "1", impressions: 10, clicks: 1, costCents: 100, conversions: 0 },
      { term: "dentista", adGroupId: "1", impressions: 5, clicks: 2, costCents: 50, conversions: 1 },
      { term: "clareamento", adGroupId: "1", impressions: 30, clicks: 3, costCents: 300, conversions: 0 },
      { term: "dentista", adGroupId: "2", impressions: 1, clicks: 0, costCents: 0, conversions: 0 },
    ];
    expect(mergeSearchTerms(rows).map((r) => [r.term, r.adGroupId, r.impressions, r.clicks])).toEqual([["clareamento", "1", 30, 3], ["dentista", "1", 15, 3], ["dentista", "2", 1, 0]]);
  });
});

describe("texto da palavra-chave", () => {
  it("limpa sinais de correspondência e espaços", () => {
    expect(cleanKeyword('  [Clareamento   Dental] ')).toEqual({ text: "clareamento dental" });
    expect(cleanKeyword('"dentista 24h"')).toEqual({ text: "dentista 24h" });
  });
  it("recusa vazio, caracteres proibidos e longa demais", () => {
    expect(cleanKeyword("   ")).toEqual({ error: "Escreva a palavra-chave." });
    expect("error" in cleanKeyword("dentista!")).toBe(true);
    expect("error" in cleanKeyword(Array(11).fill("a").join(" "))).toBe(true);
  });
});

describe("datas da campanha (v26: start_date_time)", () => {
  it("converte a hora do fuso da conta para o instante certo", () => {
    expect(googleCampaignDate("2024-07-04 09:45:19", "America/Sao_Paulo")).toBe("2024-07-04T12:45:19.000Z");
    expect(googleCampaignDate("2026-01-15 00:00:00", "America/New_York")).toBe("2026-01-15T05:00:00.000Z");
    expect(googleCampaignDate("2025-08-18", null)).toBe("2025-08-18T03:00:00.000Z");
  });
  it("sem término (2037) ou vazio vira null", () => {
    expect(googleCampaignDate("2037-12-30 23:59:59", "America/Sao_Paulo")).toBeNull();
    expect(googleCampaignDate(undefined, "America/Sao_Paulo")).toBeNull();
    expect(googleCampaignDate("ontem", "America/Sao_Paulo")).toBeNull();
  });
});
