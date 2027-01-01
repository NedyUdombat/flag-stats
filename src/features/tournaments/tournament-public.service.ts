import "server-only";

import { logServerError } from "@/lib/errors";
import { createServerClient } from "@/lib/supabase/server";
import { rankStandings } from "./standings/rank";
import {
  DEFAULT_TIEBREAKERS,
  TIEBREAKERS,
  type Tiebreaker,
} from "./structure/structure.constants";
import type { StandingRow } from "./structure/structure.types";

export type PublicTournamentTeam = {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
};

export type PublicTournamentFixture = {
  id: string;
  scheduledAt: string;
  venue: string | null;
  status: string;
  stageName: string | null;
  round: number | null;
  home: PublicTournamentTeam | null;
  away: PublicTournamentTeam | null;
  homeScore: number | null;
  awayScore: number | null;
};

export type PublicTournamentStanding = StandingRow & {
  teamSlug: string;
  logoUrl: string | null;
  stageName: string;
  rank: number;
  tied: boolean;
};

export type PublicTournamentBracketMatch = {
  fixtureId: string;
  stageName: string;
  round: number;
  matchNo: number;
  scheduledAt: string | null;
  status: string;
  homeTeamId: string | null;
  awayTeamId: string | null;
  homeTeamName: string | null;
  awayTeamName: string | null;
  homeTeamSlug: string | null;
  awayTeamSlug: string | null;
  homeLogoUrl: string | null;
  awayLogoUrl: string | null;
  homeScore: number | null;
  awayScore: number | null;
  winnerTeamId: string | null;
};

export async function getPublicTournament(slug: string) {
  const supabase = await createServerClient();
  const { data: tournament, error } = await supabase
    .from("tournaments")
    .select(
      "id, name, slug, description, format, gender_category, age_group, season, status, start_date, end_date, max_teams, roster_limit, league:leagues(id, name, slug)",
    )
    .eq("slug", slug)
    .eq("visibility", "public")
    .neq("status", "draft")
    .is("deleted_at", null)
    .maybeSingle();

  if (error || !tournament) {
    if (error) logServerError("tournamentPublic.detail", error);
    return null;
  }

  const tournamentId = tournament.id;
  const [
    stageResult,
    registrationResult,
    fixtureResult,
    standingResult,
    bracketResult,
    pairResult,
  ] = await Promise.all([
    supabase
      .from("tournament_stages")
      .select("id, name, stage_type, sequence_order, config")
      .eq("tournament_id", tournamentId)
      .order("sequence_order"),
    supabase
      .from("tournament_registrations")
      .select("team_id")
      .eq("tournament_id", tournamentId)
      .eq("status", "approved"),
    supabase
      .from("fixtures")
      .select(
        "id, stage_id, home_team_id, away_team_id, scheduled_at, venue, status, round",
      )
      .eq("tournament_id", tournamentId)
      .is("voided_at", null)
      .neq("status", "cancelled")
      .order("scheduled_at", { ascending: true }),
    supabase
      .from("tournament_standings")
      .select(
        "stage_id, group_label, team_id, team_name, team_slug, logo_url, games_played, wins, draws, losses, points_for, points_against, point_differential, standings_points",
      )
      .eq("tournament_id", tournamentId),
    supabase
      .from("tournament_bracket")
      .select(
        "fixture_id, stage_id, round, match_no, scheduled_at, status, home_team_id, away_team_id, home_team_name, away_team_name, home_team_slug, away_team_slug, home_logo_url, away_logo_url, home_score, away_score, winner_team_id",
      )
      .eq("tournament_id", tournamentId)
      .order("round")
      .order("match_no"),
    supabase
      .from("fixture_team_results")
      .select("team_id, opponent_id, table_points, stage_id")
      .eq("tournament_id", tournamentId),
  ]);

  for (const result of [
    stageResult,
    registrationResult,
    fixtureResult,
    standingResult,
    bracketResult,
    pairResult,
  ]) {
    if (result.error) logServerError("tournamentPublic.data", result.error);
  }

  const stages = stageResult.data ?? [];
  const stageNames = new Map(stages.map((stage) => [stage.id, stage.name]));
  const teamIds = new Set<string>();
  for (const registration of registrationResult.data ?? [])
    teamIds.add(registration.team_id);
  for (const fixture of fixtureResult.data ?? []) {
    if (fixture.home_team_id) teamIds.add(fixture.home_team_id);
    if (fixture.away_team_id) teamIds.add(fixture.away_team_id);
  }
  const { data: teamRows, error: teamsError } = teamIds.size
    ? await supabase
        .from("teams")
        .select("id, name, slug, logo_url")
        .in("id", [...teamIds])
    : { data: [], error: null };
  if (teamsError) logServerError("tournamentPublic.teams", teamsError);
  const teams = new Map(
    (teamRows ?? []).map((team) => [
      team.id,
      {
        id: team.id,
        name: team.name,
        slug: team.slug,
        logoUrl: team.logo_url,
      },
    ]),
  );

  const resultIds = (fixtureResult.data ?? []).map((fixture) => fixture.id);
  const { data: approvedResults, error: resultsError } = resultIds.length
    ? await supabase
        .from("results")
        .select("fixture_id, home_score, away_score")
        .in("fixture_id", resultIds)
        .eq("verification_status", "approved")
    : { data: [], error: null };
  if (resultsError) logServerError("tournamentPublic.results", resultsError);
  const scores = new Map(
    (approvedResults ?? []).map((result) => [result.fixture_id, result]),
  );

  const fixtures: PublicTournamentFixture[] = (fixtureResult.data ?? []).map(
    (fixture) => {
      const score = scores.get(fixture.id);
      return {
        id: fixture.id,
        scheduledAt: fixture.scheduled_at,
        venue: fixture.venue,
        status: fixture.status,
        stageName: fixture.stage_id
          ? (stageNames.get(fixture.stage_id) ?? null)
          : null,
        round: fixture.round,
        home: fixture.home_team_id
          ? (teams.get(fixture.home_team_id) ?? null)
          : null,
        away: fixture.away_team_id
          ? (teams.get(fixture.away_team_id) ?? null)
          : null,
        homeScore: score?.home_score ?? null,
        awayScore: score?.away_score ?? null,
      };
    },
  );

  const standingRows: (StandingRow & {
    stageId: string;
    teamSlug: string;
    logoUrl: string | null;
  })[] = (standingResult.data ?? []).map((row) => ({
    stageId: row.stage_id ?? "",
    teamId: row.team_id ?? "",
    teamName: row.team_name ?? "Team",
    teamSlug: row.team_slug ?? "",
    logoUrl: row.logo_url,
    groupLabel: row.group_label,
    gamesPlayed: row.games_played ?? 0,
    wins: row.wins ?? 0,
    draws: row.draws ?? 0,
    losses: row.losses ?? 0,
    pointsFor: row.points_for ?? 0,
    pointsAgainst: row.points_against ?? 0,
    pointDifferential: row.point_differential ?? 0,
    standingsPoints: row.standings_points ?? 0,
  }));
  const standings: PublicTournamentStanding[] = stages.flatMap((stage) => {
    const rows = standingRows.filter((row) => row.stageId === stage.id);
    const stagePairs = (pairResult.data ?? [])
      .filter(
        (pair) =>
          pair.stage_id === stage.id && pair.team_id && pair.opponent_id,
      )
      .map((pair) => ({
        teamId: pair.team_id as string,
        opponentId: pair.opponent_id as string,
        pointsFor: 0,
        pointsAgainst: 0,
        tablePoints: pair.table_points ?? 0,
      }));
    const config =
      stage.config &&
      typeof stage.config === "object" &&
      !Array.isArray(stage.config)
        ? (stage.config as Record<string, unknown>)
        : {};
    const configuredTiebreakers = Array.isArray(config.tiebreakers)
      ? config.tiebreakers.filter((value): value is Tiebreaker =>
          TIEBREAKERS.includes(value as Tiebreaker),
        )
      : DEFAULT_TIEBREAKERS;
    return rankStandings(rows, stagePairs, configuredTiebreakers).map(
      (row) => ({
        ...row,
        stageName: stage.name,
      }),
    );
  });

  const bracket: PublicTournamentBracketMatch[] = (
    bracketResult.data ?? []
  ).map((match) => ({
    fixtureId: match.fixture_id ?? "",
    stageName: match.stage_id
      ? (stageNames.get(match.stage_id) ?? "Knockout")
      : "Knockout",
    round: match.round ?? 1,
    matchNo: match.match_no ?? 0,
    scheduledAt: match.scheduled_at,
    status: match.status ?? "scheduled",
    homeTeamId: match.home_team_id,
    awayTeamId: match.away_team_id,
    homeTeamName: match.home_team_name,
    awayTeamName: match.away_team_name,
    homeTeamSlug: match.home_team_slug,
    awayTeamSlug: match.away_team_slug,
    homeLogoUrl: match.home_logo_url,
    awayLogoUrl: match.away_logo_url,
    homeScore: match.home_score,
    awayScore: match.away_score,
    winnerTeamId: match.winner_team_id,
  }));

  return {
    tournament: {
      id: tournament.id,
      name: tournament.name,
      slug: tournament.slug,
      description: tournament.description,
      format: tournament.format,
      genderCategory: tournament.gender_category,
      ageGroup: tournament.age_group,
      season: tournament.season,
      status: tournament.status,
      startDate: tournament.start_date,
      endDate: tournament.end_date,
      maxTeams: tournament.max_teams,
      rosterLimit: tournament.roster_limit,
      league: Array.isArray(tournament.league)
        ? (tournament.league[0] ?? null)
        : tournament.league,
    },
    teams: [...teams.values()].filter((team) =>
      (registrationResult.data ?? []).some(
        (registration) => registration.team_id === team.id,
      ),
    ),
    fixtures,
    standings,
    bracket,
    stages: stages.map((stage) => ({
      id: stage.id,
      name: stage.name,
      type: stage.stage_type,
    })),
  };
}

export async function getTournamentFilterOptions() {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("tournaments")
    .select(
      "id, name, format, gender_category, age_group, season, start_date, end_date, max_teams, league_id, league:leagues(id, name)",
    )
    .eq("visibility", "public")
    .neq("status", "draft")
    .is("deleted_at", null)
    .order("name", { ascending: true });

  if (error || !data) {
    if (error) logServerError("tournamentPublic.filterOptions", error);
    return [];
  }
  return data;
}
