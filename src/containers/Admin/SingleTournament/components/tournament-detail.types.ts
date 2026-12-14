import type { getTournament } from "@/features/tournaments/tournament.service";

export type TournamentDetail = NonNullable<
  Awaited<ReturnType<typeof getTournament>>
>;

export type TournamentDetailSearchParams = {
  tab?: string;
  mode?: string;
  created?: string;
  saved?: string;
};
