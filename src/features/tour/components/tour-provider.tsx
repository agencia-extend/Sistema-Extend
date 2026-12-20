"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { handleResult } from "@/lib/action-feedback";
import { markTourSeen } from "../actions";
import { GENERAL_TOUR, autoTourFor, pageTourFor, type Tour, type TourStep } from "../tours";
import { TourOverlay, findVisible } from "./tour-overlay";

type TourContext = {
  /** Abre o tour da tela atual (ou o geral, se a tela não tem um). */
  startPageTour: () => void;
  startGeneralTour: () => void;
  hasPageTour: boolean;
};

const Ctx = createContext<TourContext | null>(null);

export function useTour() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useTour fora do TourProvider");
  return ctx;
}

type Active = { tour: Tour; steps: TourStep[]; targets: (HTMLElement | null)[]; index: number };

export function TourProvider({ initialSeen, children }: { initialSeen: string[]; children: ReactNode }) {
  const pathname = usePathname();
  const [active, setActive] = useState<Active | null>(null);
  const seen = useRef(new Set(initialSeen));

  const start = useCallback((tour: Tour) => {
    // Só os passos cujo alvo está na tela agora (permissão, celular ou computador).
    const found = tour.steps.map((s) => ({ step: s, el: s.target ? findVisible(s.target) : null })).filter((x) => !x.step.target || x.el);
    if (found.length > 0) setActive({ tour, steps: found.map((x) => x.step), targets: found.map((x) => x.el), index: 0 });
  }, []);

  // Quem pulou um tour não quer outro abrindo sozinho agora; o botão de ajuda continua valendo.
  const autoOff = useRef(false);

  const close = useCallback(
    (skipped: boolean) => {
      if (skipped) autoOff.current = true;
      if (active && !seen.current.has(active.tour.id)) {
        seen.current.add(active.tour.id);
        void markTourSeen({ tourId: active.tour.id }).then((res) => handleResult(res));
      }
      setActive(null);
    },
    [active],
  );

  // Abre sozinho na primeira visita. shortcut: navegador automatizado (Playwright) não abre sozinho, senão a camada
  // do tour bloquearia os cliques dos testes; o teste do tour abre pelo botão de ajuda.
  useEffect(() => {
    if (active || autoOff.current || navigator.webdriver) return;
    const tour = autoTourFor(pathname, [...seen.current]);
    if (!tour) return;
    const t = window.setTimeout(() => start(tour), 700); // deixa a tela terminar de montar
    return () => window.clearTimeout(t);
  }, [pathname, active, start]);

  // Trocou de tela no meio do tour: fecha sem marcar (abre de novo na próxima visita).
  const tourPath = useRef(pathname);
  useEffect(() => {
    if (active && tourPath.current !== pathname) setActive(null);
    tourPath.current = pathname;
  }, [pathname, active]);

  const value = useMemo<TourContext>(
    () => ({
      startPageTour: () => start(pageTourFor(pathname) ?? GENERAL_TOUR),
      startGeneralTour: () => start(GENERAL_TOUR),
      hasPageTour: pageTourFor(pathname) !== null,
    }),
    [pathname, start],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      {active && (
        <TourOverlay
          key={active.tour.id}
          tourName={active.tour.name}
          steps={active.steps}
          target={active.targets[active.index]}
          index={active.index}
          onIndex={(index) => setActive((cur) => (cur ? { ...cur, index } : cur))}
          onClose={close}
        />
      )}
    </Ctx.Provider>
  );
}
