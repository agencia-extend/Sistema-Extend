import { describe, expect, it } from "vitest";
import { adAccessSchema } from "./access-schemas";

const id = "6f1c2c2e-6a3b-4a8e-9a43-0c2f3d5b7e11";

describe("liberação de contas (RF-PER-06)", () => {
  it("aceita lista vazia (retirar todas)", () => {
    expect(adAccessSchema.safeParse({ profileId: id, accountIds: [] }).success).toBe(true);
  });

  it("recusa conta que não é um identificador", () => {
    const r = adAccessSchema.safeParse({ profileId: id, accountIds: ["act_123"] });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].message).toBe("Conta inválida.");
  });

  it("recusa mais de 500 contas de uma vez", () => {
    const r = adAccessSchema.safeParse({ profileId: id, accountIds: Array(501).fill(id) });
    expect(r.error?.issues[0].message).toBe("Contas demais de uma vez.");
  });
});
