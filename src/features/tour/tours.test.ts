import { describe, expect, it } from "vitest";
import { GENERAL_TOUR, PAGE_TOURS, autoTourFor, pageTourFor, seenToursFrom, tourById } from "./tours";

describe("tours", () => {
  it("acha o tour de cada tela", () => {
    expect(pageTourFor("/inicio")?.id).toBe("inicio@1");
    expect(pageTourFor("/tarefas")?.id).toBe("tarefas@1");
    expect(pageTourFor("/tarefas/abc")?.id).toBe("tarefa@1");
    expect(pageTourFor("/clientes")?.id).toBe("clientes@1");
    expect(pageTourFor("/clientes/123/ficha")?.id).toBe("cliente@1");
    expect(pageTourFor("/anuncios/campanhas")?.id).toBe("anuncios@1");
    expect(pageTourFor("/configuracoes/perfil")?.id).toBe("configuracoes@1");
  });

  it("telas de cadastro não usam o tour do cliente", () => {
    expect(pageTourFor("/clientes/novo")).toBeNull();
    expect(pageTourFor("/clientes/importar")).toBeNull();
    expect(pageTourFor("/sem-acesso")).toBeNull();
  });

  it("abre primeiro o geral, depois o da tela, uma vez só", () => {
    expect(autoTourFor("/tarefas", [])).toBe(GENERAL_TOUR);
    expect(autoTourFor("/tarefas", [GENERAL_TOUR.id])?.id).toBe("tarefas@1");
    expect(autoTourFor("/tarefas", [GENERAL_TOUR.id, "tarefas@1"])).toBeNull();
    expect(autoTourFor("/clientes/novo", [GENERAL_TOUR.id])).toBeNull();
  });

  it("lê a lista de vistos sem quebrar com preferências estranhas", () => {
    expect(seenToursFrom(null)).toEqual([]);
    expect(seenToursFrom({ tours: "x" })).toEqual([]);
    expect(seenToursFrom({ tours: ["geral@1", 3, null] })).toEqual(["geral@1"]);
  });

  it("ids únicos e conhecidos; todo passo tem título e texto", () => {
    const ids = [GENERAL_TOUR, ...PAGE_TOURS].map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(tourById(id)?.id).toBe(id);
    expect(tourById("inventado@1")).toBeNull();
    for (const t of [GENERAL_TOUR, ...PAGE_TOURS]) for (const s of t.steps) expect(s.title && s.body).toBeTruthy();
  });
});
