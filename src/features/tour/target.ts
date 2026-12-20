/**
 * Acha o alvo de um passo do tour na tela. Aceita alternativas separadas por " | ", tentadas em ordem:
 * - seletor CSS comum (`nav[aria-label="Filtro"]`);
 * - `heading:Texto` → título (h1–h4) que começa com o texto;
 * - `text:Texto` → botão, link, aba ou rótulo que começa com o texto;
 * - `region:Nome` → seção, menu ou grupo cujo nome (aria-label, aria-labelledby ou 1º título) começa com o nome.
 * Só vale elemento visível (o mesmo item pode existir escondido no menu do celular).
 */
export function findTarget(target: string): HTMLElement | null {
  for (const alt of target.split(" | ")) {
    const el = findOne(alt.trim());
    if (el) return el;
  }
  return null;
}

function visible(el: HTMLElement) {
  return el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
}

const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim().toLocaleLowerCase("pt-BR");

function byText(selector: string, text: string): HTMLElement | null {
  const want = norm(text);
  // Dentro do conteúdo ou do topo; o balão do tour e os portais de menus não contam.
  for (const el of document.querySelectorAll<HTMLElement>(selector)) {
    if (el.closest("[data-tour-card]")) continue;
    const label = norm(el.getAttribute("aria-label")) || norm(el.textContent);
    if (label.startsWith(want) && visible(el)) return el;
  }
  return null;
}

/** Nome acessível de uma seção: aria-label, aria-labelledby, a legenda (fieldset) ou o primeiro título dentro dela. */
function regionName(el: HTMLElement) {
  const label = el.getAttribute("aria-label");
  if (label) return norm(label);
  const by = el.getAttribute("aria-labelledby");
  if (by) return norm(by.split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? "").join(" "));
  if (el.tagName === "FIELDSET") {
    const legend = el.querySelector(":scope > legend");
    if (legend) return norm(legend.textContent);
  }
  return norm(el.querySelector("h1, h2, h3, h4")?.textContent);
}

function byRegion(name: string): HTMLElement | null {
  const want = norm(name);
  for (const el of document.querySelectorAll<HTMLElement>("section, [role=region], aside, nav, form, fieldset, [role=group], [role=tablist]")) {
    if (el.closest("[data-tour-card]")) continue;
    if (regionName(el).startsWith(want) && visible(el)) return el;
  }
  return null;
}

function findOne(target: string): HTMLElement | null {
  if (target.startsWith("region:")) return byRegion(target.slice(7));
  if (target.startsWith("heading:")) return byText("h1, h2, h3, h4, [role=heading]", target.slice(8));
  if (target.startsWith("text:")) return byText("button, a, [role=tab], label, summary, legend", target.slice(5));
  try {
    for (const el of document.querySelectorAll<HTMLElement>(target)) if (visible(el)) return el;
  } catch {
    // Seletor inválido não pode derrubar a tela: o passo é pulado.
  }
  return null;
}
