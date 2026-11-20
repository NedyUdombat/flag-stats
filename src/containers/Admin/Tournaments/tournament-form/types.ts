import type { ReactNode } from "react";
import type {
  LeagueOption,
  TournamentActionState,
  TournamentOptions,
} from "@/features/tournaments/tournament.types";

export interface TournamentFormInitial {
  leagueId: string;
  name: string;
  description: string;
  format: string;
  genderCategory: string;
  ageGroup: string;
  season: string;
  startDate: string;
  endDate: string;
  maxTeams: string;
  rosterLimit: string;
  pointsWin: string;
  pointsDraw: string;
  pointsLoss: string;
  template: string;
  visibility: string;
  legs: string;
  tiebreakers: string[];
  groups: string;
  advancePerGroup: string;
}

export interface TournamentFormProps {
  mode: "create" | "edit";
  action: (
    prev: TournamentActionState,
    fd: FormData,
  ) => Promise<TournamentActionState>;
  options: TournamentOptions;
  leagues?: LeagueOption[];
  initial: TournamentFormInitial;

  /** Format, categories, dates and points can't change after the tournament starts. */
  locked?: boolean;
  cancelHref: string;
}

export interface FieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}

export interface FormGridProps {
  children: ReactNode;
  columns?: 1 | 2 | 3;
  className?: string;
}
