import "server-only";

import type { TeamStanding } from "@/components/standings";
import type { FeaturedAthlete } from "@/containers/Landing/featured/featured-athletes";
import type {
  LeagueResultsGroup,
  MatchResult,
} from "@/containers/Landing/featured/recent-result";
import { listPublicAthletes } from "@/features/athletes/actions/athlete-public.actions";
import { getLeagueFixtures } from "@/features/fixtures/fixtures-public.service";
import { rankStandings } from "@/features/tournaments/standings/rank";
import {
  DEFAULT_TIEBREAKERS,
  type Tiebreaker,
} from "@/features/tournaments/structure/structure.constants";
import type {
  PairResult,
  StandingRow,
} from "@/features/tournaments/structure/structure.types";
import { createServerClient } from "@/lib/supabase/server";

const one = <T>(value: T | T[] | null | undefined): T | null =>
  Array.isArray(value) ? (value[0] ?? null) : (value ?? null);

function zoneForRank(rank: number): TeamStanding["zoneColor"] {
  if (rank <= 2) return "lime";
  if (rank <= 4) return "cyan";
  return "rose";
}

export async function getLandingFeaturedData() {
  const supabase = await createServerClient();

  const publicAthletes = await listPublicAthletes({
    page: 1,
    pageSize: 5,
    sort: "most_recently_verified",
    verifiedOnly: false,
  });

  const featuredAthletes: FeaturedAthlete[] = publicAthletes.athletes.map(
    (athlete) => ({
      id: athlete.id,
      slug: athlete.slug,
      passportId: athlete.profileId,
      name: athlete.fullName,
      teamName: athlete.teamName ?? "",
      avatarUrl: athlete.photoUrl ?? "",
      caps: athlete.caps,
      touchdowns: athlete.touchdowns,
      isVerified: athlete.verified,
    }),
  );

  const { data: tournaments, error } = await supabase
    .from("tournaments")
    .select("id, name, slug, start_date, league:leagues!inner(id, name, slug)")
    .is("deleted_at", null)
    .eq("visibility", "public")
    .order("start_date", { ascending: false })
    .limit(50);

  if (error) throw error;

  type StandingsGroup = {
    id: string;
    tournamentId: string;
    tournamentName: string;
    leagueName: string;
    slug?: string;
    standings: TeamStanding[];
  };

  const standingsGroups: StandingsGroup[] = [];

  // Find the two latest tournament editions that have standings.
  for (const tournament of tournaments ?? []) {
    if (standingsGroups.length >= 2) break;

    const league = one(tournament.league);
    if (!league) continue;

    const [standingResult, pairResult, stageResult] = await Promise.all([
      supabase
        .from("tournament_standings")
        .select(
          "stage_id, team_id, team_name, group_label, games_played, wins, draws, losses, points_for, points_against, point_differential, standings_points",
        )
        .eq("tournament_id", tournament.id),

      supabase
        .from("fixture_team_results")
        .select(
          "team_id, opponent_id, points_for, points_against, table_points",
        )
        .eq("tournament_id", tournament.id),

      supabase
        .from("tournament_stages")
        .select("config, sequence_order")
        .eq("tournament_id", tournament.id)
        .order("sequence_order"),
    ]);

    if (standingResult.error) throw standingResult.error;
    if (pairResult.error) throw pairResult.error;
    if (stageResult.error) throw stageResult.error;

    if (!standingResult.data?.length) continue;

    const rows: (StandingRow & { stageId: string | null })[] =
      standingResult.data.map((row) => ({
        stageId: row.stage_id,
        teamId: row.team_id ?? "",
        teamName: row.team_name ?? "Unknown team",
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

    const pairs: PairResult[] = (pairResult.data ?? []).flatMap((row) =>
      row.team_id && row.opponent_id
        ? [
            {
              teamId: row.team_id,
              opponentId: row.opponent_id,
              pointsFor: row.points_for ?? 0,
              pointsAgainst: row.points_against ?? 0,
              tablePoints: row.table_points ?? 0,
            },
          ]
        : [],
    );

    const config = (stageResult.data?.[0]?.config ?? {}) as Record<
      string,
      unknown
    >;

    const rawTiebreakers = config.tiebreakers;

    const tiebreakers = Array.isArray(rawTiebreakers)
      ? rawTiebreakers.filter((value): value is Tiebreaker =>
          [
            "point_diff",
            "head_to_head",
            "points_for",
            "points_against",
          ].includes(String(value)),
        )
      : DEFAULT_TIEBREAKERS;

    const ranked = rankStandings(rows, pairs, tiebreakers);

    const tableRows = ranked
      .sort((a, b) => a.rank - b.rank)
      .slice(0, 5)
      .map(
        (row) =>
          ({
            rank: row.rank,
            team: { _id: row.teamId, name: row.teamName },
            played: row.gamesPlayed,
            won: row.wins,
            drawn: row.draws,
            lost: row.losses,
            points: row.standingsPoints,
            zoneColor: zoneForRank(row.rank),
          }) satisfies TeamStanding,
      );

    if (!tableRows.length) continue;

    standingsGroups.push({
      id: league.id,
      tournamentId: tournament.id,
      tournamentName: tournament.name,
      leagueName: league.name,
      slug: league.slug,
      standings: tableRows,
    });
  }

  // Fetch results independently for each selected tournament.
  // const recentResults: LeagueResultsGroup[] = await Promise.all(
  //   standingsGroups.map(async (group) => {
  //     const fixtures = await getLeagueFixtures({
  //       tournamentId: group.tournamentId,
  //     });

  //     const matches: MatchResult[] = fixtures
  //       .filter((fixture) => fixture.status === "completed" && fixture.score)
  //       .slice(0, 3)
  //       .map((fixture) => ({
  //         id: fixture.id,
  //         homeTeam: {
  //           name: fixture.homeTeam.name,
  //           logoUrl: fixture.homeTeam.logoUrl ?? undefined,
  //         },
  //         awayTeam: {
  //           name: fixture.awayTeam.name,
  //           logoUrl: fixture.awayTeam.logoUrl ?? undefined,
  //         },
  //         homeScore: fixture.score!.home,
  //         awayScore: fixture.score!.away,
  //         date: fixture.scheduledAt,
  //       }));

  //     return {
  //       id: group.tournamentId,
  //       leagueName: `${group.leagueName} — ${group.tournamentName}`,
  //       matches,
  //     };
  //   }),
  // );

  const recentResults: LeagueResultsGroup[] = [];

  for (const tournament of tournaments ?? []) {
    if (recentResults.length >= 2) break;

    const league = one(tournament.league);
    if (!league) continue;

    const fixtures = await getLeagueFixtures({
      tournamentId: tournament.id,
    });

    const matches: MatchResult[] = fixtures
      .filter((fixture) => fixture.status === "completed" && fixture.score)
      .slice(0, 3)
      .map((fixture) => ({
        id: fixture.id,
        homeTeam: {
          name: fixture.homeTeam.name,
          logoUrl: fixture.homeTeam.logoUrl ?? undefined,
        },
        awayTeam: {
          name: fixture.awayTeam.name,
          logoUrl: fixture.awayTeam.logoUrl ?? undefined,
        },
        homeScore: fixture.score?.home ?? 0,
        awayScore: fixture.score?.away ?? 0,
        date: fixture.scheduledAt,
      }));

    // Skip tournaments without completed results.
    if (!matches.length) continue;

    recentResults.push({
      id: tournament.id,
      leagueName: `${league.name} — ${tournament.name}`,
      matches,
    });
  }

  return {
    standings: standingsGroups,
    recentResults,
    featuredAthletes,
  };
}

export async function getLandingMetrics() {
  const supabase = await createServerClient();
  const [athletes, teams, tournaments] = await Promise.all([
    supabase
      .from("athletes")
      .select("id", { count: "exact", head: true })
      .is("deleted_at", null),
    supabase
      .from("teams")
      .select("id", { count: "exact", head: true })
      .is("deleted_at", null),
    supabase.from("tournaments").select("id", { count: "exact", head: true }),
  ]);

  if (athletes.error) throw athletes.error;
  if (teams.error) throw teams.error;
  if (tournaments.error) throw tournaments.error;

  return [
    { value: "1", label: "Countries onboarded" },
    { value: String(athletes.count ?? 0), label: "Verified athletes" },
    { value: String(teams.count ?? 0), label: "Teams registered" },
    { value: String(tournaments.count ?? 0), label: "Tournaments" },
  ];
}
