import "server-only";

import { withUniqueSlug } from "@/lib/slug/with-unique-slug";
import { createServerClient } from "@/lib/supabase/server";
import type { StructureInput } from "./structure/structure.schema";
import { tournamentErrorMessage } from "./tournament.constants";
import type {
  CreateTournamentInput,
  UpdateTournamentInput,
} from "./tournament.schema";
import type {
  LeagueOption,
  OpenTournamentRow,
  RefOption,
  RegistrationRow,
  TeamRegistrationRow,
  TournamentOptions,
} from "./tournament.types";

// export type ServiceResult = { ok: true } | { ok: false; message: string };
type ServiceFailure = {
  ok: false;
  message: string;
};

export type ServiceResult = { ok: true } | ServiceFailure;

type CountServiceResult = { ok: true; count: number } | ServiceFailure;

const fail = (e: { code?: string; message: string }): ServiceFailure => ({
  ok: false,
  message: tournamentErrorMessage(e.message, e.code),
});
const one = <T>(v: T | T[] | null | undefined): T | null =>
  Array.isArray(v) ? (v[0] ?? null) : (v ?? null);

export async function getTournament(id: string) {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("tournaments")
    .select("*, league:leagues(id, name, slug), stages:tournament_stages(*)")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;

  // Extract primary stage template if applicable
  const primaryStage = data.stages?.[0];
  // biome-ignore lint/suspicious/noExplicitAny: temporary
  const config = (primaryStage?.config as Record<string, any>) ?? {};

  return {
    ...data,
    template: primaryStage?.stage_type ?? "round_robin",
    legs: config.legs ?? 1,
    tiebreakers: config.tiebreakers ?? [],
    groups: config.groups ?? null,
    // advancePerGroup: config.advancePerGroup ?? null,
    advancePerGroup: config.advance_per_group ?? config.advancePerGroup ?? null,
  };
}

export async function listAdminTournaments(args: {
  q?: string;
  status?: string;
  leagueId?: string;
  page?: number;
  pageSize?: number;
}) {
  const supabase = await createServerClient();
  const pageSize = args.pageSize ?? 20;
  const page = Math.max(1, args.page ?? 1);
  const { data, error } = await supabase.rpc("admin_list_tournaments", {
    p_q: args.q,
    p_status: args.status ?? "all",
    p_league_id: args.leagueId,
    p_limit: pageSize,
    p_offset: (page - 1) * pageSize,
  });
  if (error) throw error;
  const rows = data ?? [];
  return { rows, total: Number(rows[0]?.total_count ?? 0), page, pageSize };
}

export async function listTournamentOptions(): Promise<TournamentOptions> {
  const supabase = await createServerClient();
  const [f, g, a] = await Promise.all([
    supabase
      .from("ref_formats")
      .select("key, label, active")
      .order("sort_order")
      .order("label"),
    supabase
      .from("ref_gender_categories")
      .select("key, label, active")
      .order("sort_order"),
    supabase
      .from("ref_age_groups")
      .select("key, label, active")
      .order("sort_order"),
  ]);
  const map = (rows: RefOption[] | null) => rows ?? [];
  return {
    formats: map(f.data),
    genderCategories: map(g.data),
    ageGroups: map(a.data),
  };
}

/** Claimed leagues. The caller filters to the ones the user can manage. */
export async function listLeagueOptions(): Promise<LeagueOption[]> {
  const supabase = await createServerClient();
  const { data } = await supabase
    .from("leagues")
    .select("id, name, max_teams, roster_limit")
    .is("deleted_at", null)
    .not("claimed_at", "is", null)
    .order("name")
    .limit(500);
  return (data ?? []).map((l) => ({
    id: l.id,
    name: l.name,
    maxTeams: l.max_teams,
    rosterLimit: l.roster_limit,
  }));
}

export async function listTournamentRegistrations(
  tournamentId: string,
): Promise<RegistrationRow[]> {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("tournament_registrations")
    .select(
      "id, status, rejection_reason, created_at, reviewed_at, team:teams(id, name, slug, logo_url)",
    )
    .eq("tournament_id", tournamentId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []).map((r) => ({ ...r, team: one(r.team) }));
}

export async function listTournamentsForTeam(teamId: string) {
  const supabase = await createServerClient();
  const [open, mine] = await Promise.all([
    supabase
      .from("tournaments")
      .select(
        "id, name, format, gender_category, age_group, season, start_date, end_date, max_teams, league:leagues(name)",
      )
      .eq("status", "registration_open")
      .is("deleted_at", null)
      .order("start_date")
      .limit(50),
    supabase
      .from("tournament_registrations")
      .select(
        "id, status, rejection_reason, tournament:tournaments(id, name, status, season, start_date, league:leagues(name))",
      )
      .eq("team_id", teamId)
      .order("created_at", { ascending: false }),
  ]);
  if (open.error) throw open.error;
  if (mine.error) throw mine.error;

  const registrations: TeamRegistrationRow[] = (mine.data ?? []).map((r) => {
    const t = one(r.tournament);
    return {
      id: r.id,
      status: r.status,
      rejection_reason: r.rejection_reason,
      tournament: t
        ? {
            id: t.id,
            name: t.name,
            status: t.status,
            season: t.season,
            start_date: t.start_date,
            league_name: one(t.league)?.name ?? null,
          }
        : null,
    };
  });
  const active = new Set(
    registrations
      .filter(
        (r) =>
          r.status === "pending" ||
          r.status === "approved" ||
          r.status === "invited",
      )
      .map((r) => r.tournament?.id),
  );
  const openTournaments: OpenTournamentRow[] = (open.data ?? [])
    .filter((t) => !active.has(t.id))
    .map((t) => ({ ...t, league_name: one(t.league)?.name ?? null }));

  return { open: openTournaments, registrations };
}

export async function tournamentHasVerifiedResults(id: string) {
  const supabase = await createServerClient();
  const { data } = await supabase.rpc("tournament_has_verified_results", {
    p_tournament_id: id,
  });
  return !!data;
}

export async function createTournament(i: CreateTournamentInput) {
  const supabase = await createServerClient();
  return withUniqueSlug(supabase, "tournaments", i.name, (slug) =>
    supabase.rpc("create_tournament", {
      p_league_id: i.leagueId,
      p_name: i.name,
      p_slug: slug,
      p_format: i.format,
      p_gender_category: i.genderCategory,
      p_age_group: i.ageGroup,
      p_season: i.season,
      p_start_date: i.startDate,
      p_end_date: i.endDate,
      p_description: i.description,
      p_max_teams: i.maxTeams,
      p_roster_limit: i.rosterLimit,
    }),
  );
}

export async function updateTournament(
  id: string,
  i: UpdateTournamentInput,
): Promise<ServiceResult> {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("tournaments")
    .update({
      name: i.name,
      description: i.description ?? null,
      format: i.format,
      gender_category: i.genderCategory,
      age_group: i.ageGroup,
      season: i.season,
      start_date: i.startDate,
      end_date: i.endDate,
      max_teams: i.maxTeams ?? null,
      roster_limit: i.rosterLimit ?? null,
      points_win: i.pointsWin,
      points_draw: i.pointsDraw,
      points_loss: i.pointsLoss,
      logo_url: i.logoUrl,
    })
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) return fail(error);
  if (!data) return fail({ message: "forbidden" }); // RLS filtered the row
  return { ok: true };
}

type VoidRpc =
  | "set_tournament_status"
  | "soft_delete_tournament"
  | "restore_tournament"
  | "request_tournament_registration"
  | "review_tournament_registration"
  | "withdraw_tournament_registration";

async function rpcVoid(
  fn: VoidRpc,
  args: Record<string, string | boolean | null>,
): Promise<ServiceResult> {
  const supabase = await createServerClient();
  const { error } = await supabase.rpc(fn, args as never);
  return error ? fail(error) : { ok: true };
}

export const setTournamentStatus = (id: string, status: string) =>
  rpcVoid("set_tournament_status", { p_tournament_id: id, p_status: status });
export const softDeleteTournament = (id: string) =>
  rpcVoid("soft_delete_tournament", { p_tournament_id: id });
export const restoreTournament = (id: string) =>
  rpcVoid("restore_tournament", { p_tournament_id: id });
export const requestTournamentRegistration = (
  tournamentId: string,
  teamId: string,
) =>
  rpcVoid("request_tournament_registration", {
    p_tournament_id: tournamentId,
    p_team_id: teamId,
  });
export const reviewTournamentRegistration = (
  registrationId: string,
  approve: boolean,
  reason: string | null,
) =>
  rpcVoid("review_tournament_registration", {
    p_registration_id: registrationId,
    p_approve: approve,
    p_reason: reason,
  });
export const withdrawTournamentRegistration = (registrationId: string) =>
  rpcVoid("withdraw_tournament_registration", {
    p_registration_id: registrationId,
  });

export async function createTournamentWithStructure(
  i: CreateTournamentInput & StructureInput,
) {
  const supabase = await createServerClient();

  return withUniqueSlug(supabase, "tournaments", i.name, (slug) =>
    supabase.rpc("create_tournament_with_structure", {
      p_league_id: i.leagueId,
      p_name: i.name,
      p_slug: slug,
      p_format: i.format,
      p_gender_category: i.genderCategory,
      p_age_group: i.ageGroup,
      p_season: i.season,
      p_start_date: i.startDate,
      p_end_date: i.endDate || undefined,
      p_description: i.description,
      p_max_teams: i.maxTeams,
      p_roster_limit: i.rosterLimit,
      p_template: i.template,
      p_visibility: i.visibility,
      p_legs: i.legs,
      p_tiebreakers: i.tiebreakers,
      p_groups: i.groups ?? undefined,
      p_advance_per_group: i.advancePerGroup ?? undefined,
      p_logo_url: i.logoUrl ?? undefined,
    }),
  );
}

export async function getTournamentStages(tournamentId: string) {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("tournament_stages")
    .select("*, ref_stage_types(label)")
    .eq("tournament_id", tournamentId)
    .order("sequence_order");
  if (error) throw error;
  return data ?? [];
}

export async function generateStageFixturesService(
  stageId: string,
  startDate: string,
): Promise<CountServiceResult> {
  const supabase = await createServerClient();

  const { data, error } = await supabase.rpc("generate_stage_fixtures", {
    p_stage_id: stageId,
    p_start: startDate,
  });

  if (error) return fail(error);

  return { ok: true, count: Number(data ?? 0) };
}
export async function getTournamentStructureData(tournamentId: string) {
  const supabase = await createServerClient();
  const stagesResult = await supabase
    .from("tournament_stages")
    .select("*")
    .eq("tournament_id", tournamentId)
    .order("sequence_order");
  if (stagesResult.error) throw stagesResult.error;
  const stageIds = (stagesResult.data ?? []).map((stage) => stage.id);
  const [
    registrationsResult,
    assignmentsResult,
    standingsResult,
    fixturesResult,
  ] = await Promise.all([
    supabase
      .from("tournament_registrations")
      .select("team_id, team:teams!inner(id, name, slug, logo_url)")
      .eq("tournament_id", tournamentId)
      .eq("status", "approved"),
    supabase
      .from("tournament_stage_teams")
      .select("stage_id, team_id, group_label, seed, team:teams(id, name)")
      .in("stage_id", stageIds),
    supabase
      .from("tournament_standings")
      .select(
        "stage_id, group_label, team_id, team_name, games_played, wins, draws, losses, points_for, points_against, point_differential, standings_points",
      )
      .eq("tournament_id", tournamentId),
    supabase
      .from("fixtures")
      .select(
        "id, stage_id, round, match_no, scheduled_at, status, voided_at, venue, pitch, home_team_id, away_team_id",
      )
      .eq("tournament_id", tournamentId)
      .order("scheduled_at"),
  ]);
  const error =
    registrationsResult.error ??
    assignmentsResult.error ??
    standingsResult.error ??
    fixturesResult.error;
  if (error) throw error;
  const fixtureTeamIds = [
    ...new Set(
      (fixturesResult.data ?? []).flatMap((fixture) => [
        fixture.home_team_id,
        fixture.away_team_id,
      ]),
    ),
  ];
  const fixtureTeamsResult = fixtureTeamIds.length
    ? await supabase.from("teams").select("id, name").in("id", fixtureTeamIds)
    : { data: [], error: null };
  if (fixtureTeamsResult.error) throw fixtureTeamsResult.error;
  const fixtureTeamNames = new Map(
    (fixtureTeamsResult.data ?? []).map((team) => [team.id, team.name]),
  );

  const approvedTeams = (registrationsResult.data ?? []).flatMap((row) => {
    const team = one(row.team);
    return team ? [{ ...team, id: row.team_id }] : [];
  });
  return {
    stages: stagesResult.data ?? [],
    approvedTeams,
    assignments: (assignmentsResult.data ?? []).map((row) => ({
      stage_id: row.stage_id,
      team_id: row.team_id,
      group_label: row.group_label,
      seed: row.seed,
      team_name: one(row.team)?.name ?? "Unknown team",
    })),
    standings: (standingsResult.data ?? []).flatMap((row) =>
      row.team_id && row.team_name
        ? [
            {
              stage_id: row.stage_id ?? "",
              group_label: row.group_label,
              team_id: row.team_id,
              team_name: row.team_name,
              games_played: row.games_played ?? 0,
              wins: row.wins ?? 0,
              draws: row.draws ?? 0,
              losses: row.losses ?? 0,
              points_for: row.points_for ?? 0,
              points_against: row.points_against ?? 0,
              point_differential: row.point_differential ?? 0,
              standings_points: row.standings_points ?? 0,
            },
          ]
        : [],
    ),
    fixtures: (fixturesResult.data ?? []).map((fixture) => ({
      id: fixture.id,
      stage_id: fixture.stage_id,
      round: fixture.round,
      match_no: fixture.match_no,
      scheduled_at: fixture.scheduled_at,
      status: fixture.status,
      voided_at: fixture.voided_at,
      venue: fixture.venue,
      pitch: fixture.pitch,
      home_team_name:
        fixtureTeamNames.get(fixture.home_team_id) ?? "Unknown team",
      away_team_name:
        fixtureTeamNames.get(fixture.away_team_id) ?? "Unknown team",
    })),
    fixtureSummary: stageIds.map((stageId) => {
      const stageFixtures = (fixturesResult.data ?? []).filter(
        (fixture) => fixture.stage_id === stageId,
      );
      const active = stageFixtures.filter(
        (fixture) =>
          fixture.voided_at === null && fixture.status !== "cancelled",
      );
      return {
        stage_id: stageId,
        total_count: stageFixtures.length,
        active_count: active.length,
        max_round: stageFixtures.reduce(
          (max, fixture) => Math.max(max, fixture.round ?? 0),
          0,
        ),
      };
    }),
  };
}

export async function assignTournamentStageTeams(
  stageId: string,
  assignments: {
    team_id: string;
    group_label: string | null;
    seed: number | null;
  }[],
) {
  const supabase = await createServerClient();
  const { error } = await supabase.rpc("assign_stage_teams", {
    p_stage_id: stageId,
    p_assignments: assignments,
  });
  if (error) return fail(error);
  return { ok: true } as const;
}

export async function advanceTournamentStage(
  stageId: string,
): Promise<CountServiceResult> {
  const supabase = await createServerClient();
  const { data: stage, error: stageError } = await supabase
    .from("tournament_stages")
    .select("id, tournament_id, sequence_order, config, stage_type")
    .eq("id", stageId)
    .maybeSingle();
  if (stageError || !stage)
    return { ok: false as const, message: "Stage not found." };
  if (stage.stage_type !== "group")
    return {
      ok: false as const,
      message: "Only a group stage can advance teams.",
    };

  const [standingsResult, pairsResult, assignmentsResult] = await Promise.all([
    supabase
      .from("tournament_standings")
      .select(
        "stage_id, group_label, team_id, team_name, games_played, wins, draws, losses, points_for, points_against, point_differential, standings_points",
      )
      .eq("stage_id", stageId),
    supabase
      .from("fixture_team_results")
      .select("stage_id, team_id, opponent_id, table_points")
      .eq("stage_id", stageId),
    supabase
      .from("tournament_stage_teams")
      .select("team_id, group_label")
      .eq("stage_id", stageId),
  ]);
  const error =
    standingsResult.error ?? pairsResult.error ?? assignmentsResult.error;
  if (error) return fail(error);
  const cfg = (stage.config ?? {}) as Record<string, unknown>;
  const advancePerGroup = Number(
    cfg.advance_per_group ?? cfg.advancePerGroup ?? 2,
  );
  const { selectGroupQualifiers } = await import("./structure/progression");
  const qualification = selectGroupQualifiers(
    (standingsResult.data ?? []).flatMap((row) =>
      row.team_id
        ? [
            {
              teamId: row.team_id,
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
            },
          ]
        : [],
    ),
    (pairsResult.data ?? []).flatMap((row) =>
      row.team_id && row.opponent_id
        ? [
            {
              teamId: row.team_id,
              opponentId: row.opponent_id,
              pointsFor: 0,
              pointsAgainst: 0,
              tablePoints: row.table_points ?? 0,
            },
          ]
        : [],
    ),
    [
      ...new Set(
        (assignmentsResult.data ?? [])
          .map((row) => row.group_label)
          .filter((value): value is string => !!value),
      ),
    ],
    advancePerGroup,
    (Array.isArray(cfg.tiebreakers)
      ? cfg.tiebreakers
      : [
          "point_diff",
          "head_to_head",
          "points_for",
          "points_against",
        ]) as import("./structure/structure.constants").Tiebreaker[],
  );
  if (!qualification.ok)
    return { ok: false as const, message: qualification.message };
  const { error: advanceError } = await supabase.rpc("advance_stage", {
    p_stage_id: stageId,
    p_team_ids: qualification.teamIds,
  });
  if (advanceError) return fail(advanceError);
  return { ok: true as const, count: qualification.teamIds.length };
}

export async function generateNextKnockoutRoundService(
  stageId: string,
  startDate: string,
): Promise<CountServiceResult> {
  const supabase = await createServerClient();

  const { data, error } = await supabase.rpc("generate_next_round", {
    p_stage_id: stageId,
    p_start: startDate,
  });

  if (error) return fail(error);

  return { ok: true, count: Number(data ?? 0) };
}

export async function getTournamentJoinCode(tournamentId: string) {
  const supabase = await createServerClient();
  const { data } = await supabase
    .from("tournament_join_codes")
    .select("code")
    .eq("tournament_id", tournamentId)
    .maybeSingle();
  return data?.code ?? null;
}

export async function rotateJoinCodeService(tournamentId: string) {
  const supabase = await createServerClient();
  const { data, error } = await supabase.rpc("rotate_tournament_join_code", {
    p_tournament_id: tournamentId,
  });
  if (error) return fail(error);
  return { ok: true, code: data };
}

export async function lookupTournamentByCodeService(code: string) {
  const supabase = await createServerClient();
  const { data, error } = await supabase.rpc("lookup_tournament_by_code", {
    p_code: code.trim().toUpperCase(),
  });
  if (error || !data || data.length === 0) return null;
  return data[0];
}

export async function requestRegistrationWithCodeService(
  code: string,
  teamId: string,
) {
  const supabase = await createServerClient();
  const { data, error } = await supabase.rpc("request_registration_with_code", {
    p_code: code.trim().toUpperCase(),
    p_team_id: teamId,
  });
  if (error) return fail(error);
  return { ok: true, registrationId: data };
}

export async function adminAddTeamToTournament({
  tournamentId,
  teamId,
}: {
  tournamentId: string;
  teamId: string;
}) {
  const supabase = await createServerClient();
  const { data, error } = await supabase.rpc("invite_team_to_tournament", {
    p_tournament_id: tournamentId,
    p_team_id: teamId,
  } as never);
  if (error) return fail(error);
  return { ok: true as const, registrationId: data };
}

export async function acceptTournamentInvitationService(
  registrationId: string,
) {
  const supabase = await createServerClient();
  const { error } = await supabase.rpc("accept_tournament_invitation", {
    p_registration_id: registrationId,
  } as never);
  return error ? fail(error) : { ok: true as const };
}

export async function listTeamTournamentInvitations(teamId: string) {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("tournament_registrations")
    .select("id, status, tournament:tournaments(id, name, season, start_date)")
    .eq("team_id", teamId)
    .eq("status", "invited");

  if (error) throw error;
  return data ?? [];
}

/** Competition table rows calculated from verified fixture results. */
export async function getTournamentStandings(tournamentId: string) {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("tournament_standings")
    .select(
      "stage_id, team_id, team_name, group_label, games_played, wins, draws, losses, points_for, points_against, point_differential, standings_points",
    )
    .eq("tournament_id", tournamentId);
  if (error) throw error;
  return (data ?? []).map((row) => ({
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
}

/** Verified head-to-head results used by configured standings tie-breakers. */
export async function getTournamentPairResults(tournamentId: string) {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("fixture_team_results")
    .select("team_id, opponent_id, points_for, points_against, table_points")
    .eq("tournament_id", tournamentId);
  if (error) throw error;
  return (data ?? []).flatMap((row) =>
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
}

/** Structural metadata used to organize the fixture list into stages/rounds. */
export async function getTournamentFixtureStructure(tournamentId: string) {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("fixtures")
    .select("id, stage_id, leg, round, match_no")
    .eq("tournament_id", tournamentId);
  if (error) throw error;
  return data ?? [];
}
