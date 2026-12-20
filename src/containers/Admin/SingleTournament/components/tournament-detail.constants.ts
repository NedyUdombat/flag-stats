export const TOURNAMENT_TABS = [
  { id: "overview", label: "Overview" },
  { id: "profile", label: "Profile" },
  { id: "registrations", label: "Registrations" },
  { id: "fixtures", label: "Fixtures" },
  { id: "standings", label: "Standings" },
  { id: "rosters", label: "Rosters" },
  { id: "settings", label: "Settings" },
] as const;

export type TournamentTabId = (typeof TOURNAMENT_TABS)[number]["id"];

export function isTournamentTab(
  value: string | undefined,
): value is TournamentTabId {
  return TOURNAMENT_TABS.some((tab) => tab.id === value);
}
