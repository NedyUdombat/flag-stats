"use client";

import { useState } from "react";

export const STEPS = [
  { key: "basics", label: "Basics" },
  { key: "category", label: "Category" },
  { key: "structure", label: "Structure" },
  { key: "schedule", label: "Schedule" },
  { key: "limits", label: "Limits" },
  { key: "points", label: "Points" },
] as const;

export type TournamentStep = (typeof STEPS)[number]["key"];

export function useTournamentFormSteps(mode: "create" | "edit") {
  const visibleSteps =
    mode === "edit"
      ? STEPS
      : STEPS.filter((step) => step.key !== "points");

  const [step, setStep] = useState(0);
  const [maxVisited, setMaxVisited] = useState(0);

  const isFirst = step === 0;
  const isLast = step === visibleSteps.length - 1;

  function goTo(index: number) {
    if (index < 0 || index >= visibleSteps.length) return;
    if (index > maxVisited) return;

    setStep(index);
  }

  function next() {
    if (isLast) return;

    const nextStep = step + 1;

    setStep(nextStep);
    setMaxVisited((current) => Math.max(current, nextStep));
  }

  function back() {
    if (isFirst) return;
    setStep((current) => current - 1);
  }

  function canGo(index: number) {
    return index <= maxVisited;
  }

  return {
    step,
    steps: visibleSteps,
    isFirst,
    isLast,
    goTo,
    next,
    back,
    canGo,
  };
}