/**
 * Passo do tour. `target` usa a sintaxe de `findTarget` (CSS, `heading:`, `text:`, `region:`); sem alvo, o balão
 * fica no centro. `path`: tela em que o passo aparece (o tour navega até ela); sem `path`, vale a tela atual.
 */
export type TourStep = { target?: string; title: string; body: string; path?: string };

/** `match` só nos tours de tela (qual tela abre qual tour). */
export type Tour = { id: string; name: string; match?: RegExp; steps: TourStep[] };

/** Partes que toda tela com cabeçalho padrão tem (PageHeader/PageBody). */
export const HEADER = '[data-tour="page-title"]';
export const ACTIONS = '[data-tour="page-actions"]';
export const BODY = '[data-tour="page-body"]';
