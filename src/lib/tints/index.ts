import {
  ATHLETE_TINTS,
  BASE_TINTS,
  LEAGUE_TINTS,
  ORGANISATION_TINTS,
  TEAMS_TINTS,
  TOURNAMENT_TINTS,
} from "./tints";

export function getAthleteTint(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % ATHLETE_TINTS.length;
  return ATHLETE_TINTS[index];
}

export function getLeagueTint(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % LEAGUE_TINTS.length;
  return LEAGUE_TINTS[index];
}

export function getTeamTint(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % TEAMS_TINTS.length;
  return TEAMS_TINTS[index];
}

export function getTournamentTint(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % TOURNAMENT_TINTS.length;
  return TOURNAMENT_TINTS[index];
}

export function getOrganizationTint(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % ORGANISATION_TINTS.length;
  return ORGANISATION_TINTS[index];
}

export function getBaseTints(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % BASE_TINTS.length;
  return BASE_TINTS[index];
}
