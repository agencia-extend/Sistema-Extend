"use client";

import { CircleHelp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTour } from "./tour-provider";

/** "Como funciona esta tela": abre o tour da tela atual (ou o da função). */
export function TourHelpButton() {
  const { startPageTour, hasPageTour } = useTour();
  const label = hasPageTour ? "Como funciona esta tela" : "Tour da sua função";
  return (
    <Button variant="ghost" size="icon" className="size-10" onClick={startPageTour} aria-label={label} title={label} data-tour="help">
      <CircleHelp aria-hidden="true" />
    </Button>
  );
}
