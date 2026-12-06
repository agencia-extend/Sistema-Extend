import { describe, expect, it } from "vitest";
import { META_OBJECTIVE, callToAction, metaTargeting } from "./create";

const base = { countries: [], cities: [], regions: [], ageMin: 18, ageMax: 65, genders: [] as ("homens" | "mulheres")[] };

describe("criar campanha na Meta", () => {
  it("sem local escolhido vale o Brasil todo", () => {
    expect(metaTargeting(base)).toEqual({ geo_locations: { countries: ["BR"] }, age_min: 18, age_max: 65, targeting_automation: { advantage_audience: 0 } });
  });

  it("cidades com raio e estados; sem o Brasil todo junto", () => {
    const t = metaTargeting({ ...base, cities: [{ key: "123", radiusKm: 17 }], regions: ["456"] });
    expect(t.geo_locations).toEqual({ regions: [{ key: "456" }], cities: [{ key: "123", radius: 17, distance_unit: "kilometer" }] });
  });

  it("gênero só quando é um só", () => {
    expect(metaTargeting({ ...base, genders: ["mulheres"] }).genders).toEqual([2]);
    expect(metaTargeting({ ...base, genders: ["homens"] }).genders).toEqual([1]);
    expect(metaTargeting({ ...base, genders: ["homens", "mulheres"] }).genders).toBeUndefined();
  });

  it("objetivos da Meta", () => {
    expect(META_OBJECTIVE.whatsapp).toEqual({ objective: "OUTCOME_ENGAGEMENT", optimization: "CONVERSATIONS", destination: "WHATSAPP" });
    expect(META_OBJECTIVE.alcance.destination).toBeNull();
  });

  it("botão do WhatsApp e do site", () => {
    expect(callToAction("whatsapp", "LEARN_MORE", "x")).toEqual({ type: "WHATSAPP_MESSAGE", value: { app_destination: "WHATSAPP" } });
    expect(callToAction("trafego", "SHOP_NOW", "https://loja.com")).toEqual({ type: "SHOP_NOW", value: { link: "https://loja.com" } });
  });
});
