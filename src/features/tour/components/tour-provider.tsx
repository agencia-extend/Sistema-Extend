"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { handleResult } from "@/lib/action-feedback";
import { markToursSeen } from "../actions";
import { findTarget } from "../target";
import { autoTourFor, pageTourFor } from "../tours";
import type { Tour } from "../types";
import { TourOverlay } from "./tour-overlay";

type TourContext = {
  /** Abre o tour da tela atual (ou o da função, se a tela não tem um). */
  startPageTour: () => void;
  startRoleTour: () => void;
  hasPageTour: boolean;
};

const Ctx = createContext<TourContext | null>(null);

export function useTour() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useTour fora do TourProvider");
  return ctx;
}

type Active = { tour: Tour; index: number; el: HTMLElement | null };

const WAIT_MS = 8000;

export function TourProvider({ initialSeen, roleTour, children }: { initialSeen: string[]; roleTour: Tour; children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [active, setActive] = useState<Active | null>(null);
  const [loading, setLoading] = useState(false);
  const seen = useRef(new Set(initialSeen));
  const path = useRef(pathname);
  // Telas que o próprio tour abriu: trocar para elas não fecha o tour.
  const expected = useRef<string | null>(null);
  const run = useRef(0);
  // Quem pulou um tour não quer outro abrindo sozinho agora; o botão de ajuda continua valendo.
  const autoOff = useRef(false);

  useEffect(() => {
    path.current = pathname;
  }, [pathname]);

  /** Mostra o passo `from` (ou o próximo que der, na direção `dir`): abre a tela do passo e espera o alvo. */
  const show = useCallback(
    async (tour: Tour, from: number, dir: 1 | -1): Promise<"shown" | "end" | "cancel"> => {
      const token = ++run.current;
      for (let i = from; i >= 0 && i < tour.steps.length; i += dir) {
        const step = tour.steps[i];
        const navigating = Boolean(step.path && path.current !== step.path);
        if (navigating) {
          setLoading(true);
          expected.current = step.path!;
          router.push(step.path!);
        }
        // Até 8 s para a tela nova chegar; depois que chega, até 2 s para as partes que carregam por último. Passo da
        // mesma tela: ela já está pronta, então o alvo que falta (lista vazia, botão do outro aparelho) é pulado logo.
        const navDeadline = Date.now() + WAIT_MS;
        let targetDeadline = navigating ? 0 : Date.now() + 350;
        let el: HTMLElement | null = null;
        while (true) {
          if (token !== run.current) return "cancel"; // outro clique já mandou para outro passo
          const onPage = !step.path || path.current === step.path;
          if (onPage && !targetDeadline) targetDeadline = Date.now() + 2000;
          el = onPage && step.target ? findTarget(step.target) : null;
          if (onPage && (!step.target || el)) break;
          if (Date.now() > (onPage ? targetDeadline : navDeadline)) break;
          await new Promise((r) => setTimeout(r, 80));
        }
        if (token !== run.current) return "cancel";
        const onPage = !step.path || path.current === step.path;
        if (onPage && (!step.target || el)) {
          setLoading(false);
          setActive({ tour, index: i, el });
          // Enquanto a pessoa lê, a próxima tela já vai carregando: a troca fica quase instantânea.
          const next = tour.steps.slice(i + 1).find((s) => s.path && s.path !== path.current)?.path;
          if (next) router.prefetch(next);
          return "shown";
        }
        // Alvo não apareceu (lista vazia, papel sem aquilo): segue para o próximo.
      }
      setLoading(false);
      // Acabaram os passos nessa direção: voltando, fica onde está; indo, o tour terminou.
      return dir === 1 ? "end" : "shown";
    },
    [router],
  );

  const markSeen = useCallback((tour: Tour) => {
    // O tour da função já passou pelas telas: o tour de cada uma delas não abre sozinho depois.
    const ids = [tour.id, ...tour.steps.map((s) => (s.path ? pageTourFor(s.path)?.id : undefined))].filter(
      (id): id is string => Boolean(id) && !seen.current.has(id!),
    );
    const unique = [...new Set(ids)];
    if (unique.length === 0) return;
    unique.forEach((id) => seen.current.add(id));
    void markToursSeen({ tourIds: unique }).then((res) => handleResult(res));
  }, []);

  

  const close = useCallback(
    (skipped: boolean) => {
      run.current++;
      if (skipped) autoOff.current = true;
      if (active) markSeen(active.tour);
      expected.current = null;
      setLoading(false);
      setActive(null);
    },
    [active, markSeen],
  );

  const go = useCallback(
    (index: number) => {
      if (!active) return;
      if (index >= active.tour.steps.length) return close(false);
      const tour = active.tour;
      void show(tour, index, index > active.index ? 1 : -1).then((r) => {
        if (r === "end") {
          markSeen(tour);
          setActive(null);
        }
      });
    },
    [active, close, show, markSeen],
  );

  const start = useCallback(
    (tour: Tour) =>
      void show(tour, 0, 1).then((r) => {
        // Nenhum passo deu para mostrar: marca para não tentar abrir sozinho a cada visita.
        if (r === "end") markSeen(tour);
      }),
    [show, markSeen],
  );

  // Trocou de tela por conta própria (voltar do navegador, link): fecha sem marcar.
  useEffect(() => {
    if (!active && !loading) return;
    if (pathname === expected.current) return;
    const step = active?.tour.steps[active.index];
    if (active && !step?.path && !expected.current) {
      // Tour de tela: só vale na tela em que abriu.
      run.current++;
      setActive(null);
      setLoading(false);
    } else if (expected.current && pathname !== expected.current) {
      run.current++;
      expected.current = null;
      setActive(null);
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reage só à troca de tela
  }, [pathname]);

  // Abre sozinho: primeiro o da função, depois o de cada tela na primeira visita. shortcut: navegador automatizado
  // (Playwright) não abre sozinho, senão a camada do tour bloquearia os cliques dos outros testes; o teste do tour
  // abre pelo botão de ajuda e pelo menu do usuário.
  useEffect(() => {
    if (active || loading || autoOff.current || navigator.webdriver) return;
    const tour = autoTourFor(pathname, [...seen.current], roleTour);
    if (!tour) return;
    const t = window.setTimeout(() => start(tour), 800); // deixa a tela terminar de montar
    return () => window.clearTimeout(t);
  }, [pathname, active, loading, roleTour, start]);

  const value = useMemo<TourContext>(
    () => ({
      startPageTour: () => start(pageTourFor(pathname) ?? roleTour),
      startRoleTour: () => start(roleTour),
      hasPageTour: pageTourFor(pathname) !== null,
    }),
    [pathname, roleTour, start],
  );

  const step = active?.tour.steps[active.index];
  // Número do passo entre os que existem para a pessoa (os de telas que ela não abre já saíram).
  return (
    <Ctx.Provider value={value}>
      {children}
      {loading && (
        <div role="status" className="fixed inset-x-0 bottom-24 z-61 mx-auto w-fit rounded-full bg-night px-4 py-2 text-sm text-night-text shadow-lg md:bottom-8">
          Abrindo a próxima tela…
        </div>
      )}
      {active && step && !loading && (
        <TourOverlay
          key={`${active.tour.id}-${active.index}`}
          tourName={active.tour.name}
          step={step}
          target={active.el}
          index={active.index}
          total={active.tour.steps.length}
          onIndex={go}
          onClose={close}
        />
      )}
    </Ctx.Provider>
  );
}
