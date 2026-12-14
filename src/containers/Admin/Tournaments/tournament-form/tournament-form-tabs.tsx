"use client";

import { Check } from "lucide-react";
import { cn } from "@/utils/cn";
import type { TournamentStep } from "./tournament-form.logic";

export interface TournamentStepProp {
  key: TournamentStep;
  label: string;
}

interface Props {
  step: number;
  steps: TournamentStepProp[];
  goTo: (index: number) => void;
  canGo: (index: number) => boolean;
}

export function TournamentFormTabs({ step, steps, goTo, canGo }: Props) {
  return (
    <nav
      aria-label="Tournament form steps"
      className="grid grid-cols-2 gap-2 rounded-lg border border-white/10 p-2 sm:grid-cols-5"
    >
      {steps.map((item, index) => {
        const active = step === index;
        const completed = step > index;
        const accessible = canGo(index);

        return (
          <button
            key={item.key}
            type="button"
            onClick={() => goTo(index)}
            disabled={!accessible}
            aria-current={active ? "step" : undefined}
            className={cn(
              "flex min-h-11 min-w-0 items-center gap-2 rounded-md px-3 py-2 text-left transition-colors",
              active
                ? "bg-zs-raised text-accent-gold"
                : completed
                  ? "border-zs-lime/30 text-zs-ink"
                  : "border-white/10 text-zs-muted",
              !accessible && "cursor-not-allowed opacity-50",
            )}
          >
            <span
              className={cn(
                "flex size-6 border shrink-0 items-center justify-center rounded-full text-xs",
                active
                  ? "border-accent-gold bg-accent-gold/10 text-accent-gold"
                  : completed
                    ? "bg-zs-lime/20 text-zs-lime"
                    : "bg-white/5",
              )}
            >
              {completed ? <Check className="size-3.5" /> : index + 1}
            </span>

            <span className="truncate text-xs font-medium">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
