import { readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { NAV_GROUPS, SETTINGS_PAGES } from "@/config/navigation";
import type { PermissionMap } from "@/domain/permissions";
import { PAGE_TOURS, autoTourFor, isKnownTourId, pageTourFor, seenToursFrom } from "./tours";
import { ROLE_KEYS, ROLE_TOUR_INTERNALS, buildRoleTour, canOpen, isRoleTourId, roleTourId } from "./role-tours";

/** Todas as telas do sistema interno, com um id de exemplo no lugar dos segmentos dinâmicos. */
function appRoutes(): string[] {
  const root = join(process.cwd(), "src/app/(app)");
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (name === "page.tsx") {
        const rel = relative(root, dir).split(/[\\/]/).filter((s) => s && !s.startsWith("("));
        out.push("/" + rel.map((s) => (s.startsWith("[") ? "abc123" : s)).join("/"));
      }
    }
  };
  walk(root);
  return out;
}

describe("tours de tela", () => {
  it("toda tela do sistema tem um tour", () => {
    const missing = appRoutes().filter((r) => r !== "/sem-acesso" && !pageTourFor(r));
    expect(missing).toEqual([]);
  });

  it("cada tela pega o tour certo (o mais específico vence)", () => {
    expect(pageTourFor("/tarefas")?.name).toBe("Minhas tarefas");
    expect(pageTourFor("/tarefas/abc")?.name).toBe("Tarefa");
    expect(pageTourFor("/clientes/novo")?.name).toBe("Novo fechamento");
    expect(pageTourFor("/clientes/abc")?.name).toBe("Cliente");
    expect(pageTourFor("/clientes/abc/trafego")?.name).toBe("Tráfego do cliente");
    expect(pageTourFor("/anuncios/campanhas/nova")?.name).toBe("Nova campanha");
    expect(pageTourFor("/anuncios/campanhas/abc")?.name).toBe("Campanha");
    expect(pageTourFor("/anuncios/campanhas")?.name).toBe("Anúncios");
    expect(pageTourFor("/comercial/leads/abc")?.name).toBe("Lead");
    expect(pageTourFor("/configuracoes")?.name).toBe("Meu perfil");
    expect(pageTourFor("/configuracoes/usuarios/abc")?.name).toBe("Pessoa");
    expect(pageTourFor("/sem-acesso")).toBeNull();
  });

  it("ids únicos; todo passo tem título e texto", () => {
    const ids = PAGE_TOURS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of PAGE_TOURS) {
      expect(t.steps.length).toBeGreaterThan(0);
      for (const s of t.steps) expect(s.title && s.body && !s.path).toBeTruthy();
    }
  });
});

describe("tour da função", () => {
  const all = Object.fromEntries(
    [...NAV_GROUPS.flatMap((g) => g.items.flatMap((i) => i.anyOf ?? [])), ...SETTINGS_PAGES.flatMap((p) => (p.perm ? [p.perm] : []))].map((k) => [k, "all"]),
  ) as PermissionMap;

  it("toda tela citada nos capítulos existe no menu ou nas Configurações", () => {
    for (const steps of Object.values(ROLE_TOUR_INTERNALS.C)) for (const s of steps) if (s.path) expect(canOpen(s.path, all), s.path).toBe(true);
    for (const key of ROLE_KEYS) {
      for (const c of ROLE_TOUR_INTERNALS.ROLE_CHAPTERS[key]) expect(ROLE_TOUR_INTERNALS.C[c], `${key}: ${c}`).toBeDefined();
      expect(ROLE_TOUR_INTERNALS.FINALE[key]).toBeDefined();
    }
  });

  it("só entra tela que a pessoa pode abrir", () => {
    const editor = { "tasks.read": "own", "calendar.read": "own", "clients.read": "clients", "creatives.produce": "own" } as PermissionMap;
    const tour = buildRoleTour(["editor_video"], editor);
    const paths = new Set(tour.steps.flatMap((s) => (s.path ? [s.path] : [])));
    // O roteiro da edição e, depois, o resto que ela abre (Clientes, Quadros); nada de Anúncios ou Comercial.
    expect([...paths].sort()).toEqual(["/agenda", "/clientes", "/configuracoes/notificacoes", "/criativos", "/inicio", "/quadros", "/tarefas"]);
    const order = tour.steps.flatMap((s) => (s.path ? [s.path] : []));
    expect(order.indexOf("/tarefas")).toBeLessThan(order.indexOf("/clientes"));
    expect(tour.steps.at(-1)?.title).toBe("Seu dia na edição");
  });

  it("o tour passa por toda tela do menu que a pessoa abre (o sistema inteiro)", () => {
    for (const key of ROLE_KEYS) {
      const tour = buildRoleTour([key], all);
      const paths = new Set(tour.steps.flatMap((s) => (s.path ? [s.path] : [])));
      const menu = NAV_GROUPS.flatMap((g) => g.items.map((i) => i.href));
      expect(menu.filter((h) => !paths.has(h)), key).toEqual([]);
      // Cada tela aparece num trecho só (não volta para uma tela já vista).
      const order = tour.steps.flatMap((s) => (s.path ? [s.path] : []));
      const runs = order.filter((p, i) => p !== order[i - 1]);
      expect(new Set(runs).size, key).toBe(runs.length);
    }
  });

  it("cada papel tem um roteiro diferente, que começa nas boas-vindas", () => {
    const titles = new Set(ROLE_KEYS.map((k) => buildRoleTour([k], all).steps.at(-1)!.title));
    expect(titles.size).toBeGreaterThan(8);
    for (const k of ROLE_KEYS) expect(buildRoleTour([k], all).steps[0].title).toBe("Boas-vindas ao Sistema Extend");
  });

  it("dois papéis juntam os capítulos sem repetir", () => {
    const both = buildRoleTour(["comercial", "atendimento"], all);
    const titles = both.steps.map((s) => `${s.path}|${s.title}`);
    expect(new Set(titles).size).toBe(titles.length);
    expect(both.steps.some((s) => s.path === "/comercial")).toBe(true);
    expect(both.steps.some((s) => s.path === "/atendimento")).toBe(true);
    // Começa pelo trabalho do primeiro papel e termina ligando o aviso no celular.
    const paths = both.steps.flatMap((s) => (s.path ? [s.path] : []));
    expect(paths.indexOf("/comercial")).toBeLessThan(paths.indexOf("/agenda"));
    expect(paths.at(-1)).toBe("/configuracoes/notificacoes");
  });

  it("o id muda com o papel (papel novo, tour novo) e é aceito na gravação", () => {
    expect(roleTourId(["gestor_trafego"])).toBe("funcao@2:gestor_trafego");
    expect(roleTourId(["designer", "admin", "inventado"])).toBe("funcao@2:admin+designer");
    expect(isRoleTourId("funcao@2:admin+designer")).toBe(true);
    expect(isRoleTourId("funcao@2:hacker")).toBe(false);
    expect(isKnownTourId("funcao@2:comercial")).toBe(true);
    expect(isKnownTourId("tarefas@2")).toBe(true);
    expect(isKnownTourId("inventado@1")).toBe(false);
  });
});

describe("o que abre sozinho", () => {
  const role = buildRoleTour(["designer"], { "tasks.read": "own" });
  it("primeiro o da função, depois o da tela, uma vez só", () => {
    expect(autoTourFor("/tarefas", [], role)).toBe(role);
    expect(autoTourFor("/tarefas", [role.id], role)?.id).toBe(pageTourFor("/tarefas")!.id);
    expect(autoTourFor("/tarefas", [role.id, pageTourFor("/tarefas")!.id], role)).toBeNull();
  });

  it("lê a lista de vistos sem quebrar com preferências estranhas", () => {
    expect(seenToursFrom(null)).toEqual([]);
    expect(seenToursFrom({ tours: "x" })).toEqual([]);
    expect(seenToursFrom({ tours: ["inicio@2", 3, null] })).toEqual(["inicio@2"]);
  });
});
