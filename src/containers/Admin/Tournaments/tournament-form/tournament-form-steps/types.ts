import type { ReactNode } from "react";

import type { RefOption } from "@/features/tournaments/tournament.types";

import type { TournamentFormInitial } from "../types";

export type TournamentFieldErrors = Record<string, string | undefined>;

export interface InputOptions {
  type?: string;
  hint?: string;
  lock?: boolean;
  className?: string;
}

export type InputRenderer = (
  name: keyof TournamentFormInitial,
  label: string,
  options?: InputOptions,
) => ReactNode;

export type SelectRenderer = (
  name: "format" | "genderCategory" | "ageGroup",
  label: string,
  options: RefOption[],
) => ReactNode;

export interface TournamentStepProps {
  initial: TournamentFormInitial;
  errors: TournamentFieldErrors;
  input: InputRenderer;
  select: SelectRenderer;
}
