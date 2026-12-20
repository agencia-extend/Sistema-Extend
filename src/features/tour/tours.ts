import { PAGE_TOURS } from "./page-tours";
import { isRoleTourId } from "./role-tours";
import type { Tour } from "./types";

export { PAGE_TOURS };

/** Tour da tela aberta, se houver (o primeiro que casar). */
export function pageTourFor(pathname: string): Tour | null {
  return PAGE_TOURS.find((t) => t.match?.test(pathname)) ?? null;
}

/** Id que pode ser gravado como visto: um tour de tela ou o tour da função. */
export function isKnownTourId(id: string): boolean {
  return isRoleTourId(id) || PAGE_TOURS.some((t) => t.id === id);
}

/** Lista de tours vistos guardada em profiles.preferences.tours (aceita lixo sem quebrar). */
export function seenToursFrom(preferences: unknown): string[] {
  const tours = (preferences as { tours?: unknown } | null)?.tours;
  return Array.isArray(tours) ? tours.filter((t): t is string => typeof t === "string") : [];
}

/** Qual tour abrir sozinho: primeiro o da função; depois o da tela, uma vez. */
export function autoTourFor(pathname: string, seen: readonly string[], roleTour: Tour): Tour | null {
  if (!seen.includes(roleTour.id)) return roleTour;
  const page = pageTourFor(pathname);
  return page && !seen.includes(page.id) ? page : null;
}
