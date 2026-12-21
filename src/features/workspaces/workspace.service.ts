import "server-only";

import { notFound } from "next/navigation";
import { cache } from "react";
import { getAthleteDetail } from "@/features/athletes/athlete.service";
import { canManageOrganization } from "@/lib/permissions";
import { createServerClient } from "@/lib/supabase/server";
import type { CurrentUser } from "@/types/users/types";
import type {
  Workspace,
  WorkspaceActivity,
  WorkspaceDashboardData,
  WorkspaceFixture,
  WorkspaceType,
} from "./workspace.types";

const hrefFor = (type: WorkspaceType, id: string) =>
  `/admin/${type === "organization" ? "organizations" : `${type}s`}/${id}`;

const uniqueIds = (values: (string | null)[]) => [
  ...new Set(values.filter((value): value is string => Boolean(value))),
];

export const listUserWorkspaces = cache(
  async (user: CurrentUser): Promise<Workspace[]> => {
    const supabase = await createServerClient();
    const teamIds = uniqueIds(
      user.roles
        .filter((role) => role.role === "team_admin")
        .map((role) => role.teamId),
    );
    const leagueIds = uniqueIds(
      user.roles
        .filter((role) => role.role === "league_admin")
        .map((role) => role.leagueId),
    );
    const organizationIds = uniqueIds(
      user.roles
        .filter((role) => role.role === "federation_admin")
        .map((role) => role.organizationId),
    );
    const platformAdmin = user.platformRole === "super_admin";

    const effectiveLeagueIds = uniqueIds([
      ...leagueIds,
      ...(user.inheritedLeagueIds ?? []),
    ]);

    const [
      teamsResult,
      leaguesResult,
      organizationsResult,
      athleteResult,
      tournamentsResult,
    ] = await Promise.all([
      platformAdmin
        ? supabase
            .from("teams")
            .select("id, name, logo_url, home_city")
            .is("deleted_at", null)
            .limit(500)
        : teamIds.length
          ? supabase
              .from("teams")
              .select("id, name, logo_url, home_city")
              .in("id", teamIds)
              .is("deleted_at", null)
          : Promise.resolve({ data: [] }),
      platformAdmin
        ? supabase
            .from("leagues")
            .select("id, name, logo_url, region")
            .is("deleted_at", null)
            .limit(500)
        : leagueIds.length
          ? supabase
              .from("leagues")
              .select("id, name, logo_url, region")
              .in("id", leagueIds)
              .is("deleted_at", null)
          : Promise.resolve({ data: [] }),
      platformAdmin
        ? supabase
            .from("organizations")
            .select("id, name, logo_url, country")
            .limit(500)
        : organizationIds.length
          ? supabase
              .from("organizations")
              .select("id, name, logo_url, country")
              .in("id", organizationIds)
          : Promise.resolve({ data: [] }),
      supabase
        .from("athletes")
        .select("id, full_name, photo_url, slug, primary_position")
        .eq("profile_user_id", user.id)
        .is("deleted_at", null)
        .order("full_name")
        .limit(100),
      platformAdmin
        ? supabase
            .from("tournaments")
            .select(
              "id, name, logo_url, league_id, format, gender_category, age_group, status",
            )
            .is("deleted_at", null)
            .limit(500)
        : effectiveLeagueIds.length
          ? supabase
              .from("tournaments")
              .select(
                "id, name, logo_url, league_id, format, gender_category, age_group, status",
              )
              .in("league_id", effectiveLeagueIds)
              .is("deleted_at", null)
              .limit(500)
          : Promise.resolve({ data: [] }),
    ]);

    const workspaces: Workspace[] = [];
    for (const row of teamsResult.data ?? [])
      workspaces.push({
        id: row.id,
        type: "team",
        name: row.name,
        imageUrl: row.logo_url,
        href: hrefFor("team", row.id),
        location: row.home_city,
      });
    for (const row of leaguesResult.data ?? [])
      workspaces.push({
        id: row.id,
        type: "league",
        name: row.name,
        imageUrl: row.logo_url,
        href: hrefFor("league", row.id),
        location: row.region,
      });
    for (const row of organizationsResult.data ?? [])
      workspaces.push({
        id: row.id,
        type: "organization",
        name: row.name,
        imageUrl: row.logo_url,
        href: hrefFor("organization", row.id),
        location: row.country,
      });

    // Organisation admins can also switch directly into each associated league workspace.
    if (organizationIds.length && !platformAdmin) {
      const { data: inheritedLeagues } = await supabase
        .from("leagues")
        .select("id, name, logo_url, region")
        .in("organization_id", organizationIds)
        .is("deleted_at", null);
      const known = new Set(
        workspaces
          .filter((workspace) => workspace.type === "league")
          .map((workspace) => workspace.id),
      );
      for (const row of inheritedLeagues ?? []) {
        if (!known.has(row.id))
          workspaces.push({
            id: row.id,
            type: "league",
            name: row.name,
            imageUrl: row.logo_url,
            href: hrefFor("league", row.id),
            inherited: true,
            location: row.region,
          });
      }

      const inheritedLeagueIds = uniqueIds(
        (inheritedLeagues ?? []).map((league) => league.id),
      );
      const existingTournamentIds = new Set(
        (tournamentsResult.data ?? []).map((tournament) => tournament.id),
      );
      if (inheritedLeagueIds.length) {
        const { data: inheritedTournaments } = await supabase
          .from("tournaments")
          .select(
            "id, name, logo_url, league_id, format, gender_category, age_group, status",
          )
          .in("league_id", inheritedLeagueIds)
          .is("deleted_at", null)
          .limit(500);
        for (const row of inheritedTournaments ?? []) {
          if (!existingTournamentIds.has(row.id))
            workspaces.push({
              id: row.id,
              type: "tournament",
              name: row.name,
              imageUrl: row.logo_url,
              href: hrefFor("tournament", row.id),
              inherited: true,
              location: null,
              tournamentMeta: {
                format: row.format,
                gender_category: row.gender_category,
                age_group: row.age_group,
                status: row.status,
              },
            });
        }
      }
    }

    for (const row of tournamentsResult.data ?? [])
      workspaces.push({
        id: row.id,
        type: "tournament",
        name: row.name,
        imageUrl: row.logo_url,
        href: hrefFor("tournament", row.id),
        location: null,
        tournamentMeta: {
          format: row.format,
          gender_category: row.gender_category,
          age_group: row.age_group,
          status: row.status,
        },
      });

    for (const athlete of athleteResult.data ?? []) {
      workspaces.push({
        id: athlete.id,
        type: "athlete",
        name: athlete.full_name,
        imageUrl: athlete.photo_url,
        href: hrefFor("athlete", athlete.id),
        publicHref: `/athletes/${athlete.slug}`,
        location: null,
        athleteMeta: {
          primary_position: athlete.primary_position,
        },
      });
    }

    const order: Record<WorkspaceType, number> = {
      team: 0,
      league: 1,
      organization: 2,
      athlete: 3,
      tournament: 4,
    };
    return workspaces.sort(
      (a, b) => order[a.type] - order[b.type] || a.name.localeCompare(b.name),
    );
  },
);

export async function getOrganizationWorkspaceForUser(
  user: CurrentUser,
  organizationId: string,
): Promise<Workspace> {
  if (!canManageOrganization(user, organizationId)) notFound();
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("organizations")
    .select("id, name, logo_url, country")
    .eq("id", organizationId)
    .maybeSingle();
  if (error || !data) notFound();
  return {
    id: data.id,
    type: "organization",
    name: data.name,
    imageUrl: data.logo_url,
    href: `/admin/organizations/${data.id}`,
    location: data.country,
  };
}

export async function requireWorkspace(
  user: CurrentUser,
  type: WorkspaceType,
  id: string,
): Promise<Workspace> {
  const workspace = (await listUserWorkspaces(user)).find(
    (item) => item.type === type && item.id === id,
  );
  if (!workspace) notFound();
  return workspace;
}

type WorkspaceCounts = {
  active_athletes: number;
  tournament_entries: number;
  leagues_count: number;
  active_tournaments: number;
  registered_teams: number;
  upcoming_fixtures: number;
  approved_results: number;
  pending_results: number;
};

type FixtureRow = {
  id: string;
  tournament_id: string;
  tournament_name: string;
  league_name: string;
  scheduled_at: string;
  venue: string | null;
  pitch: string | null;
  fixture_status: string;
  home_team_name: string;
  away_team_name: string;
  home_score: number | null;
  away_score: number | null;
  result_status: string | null;
  has_open_dispute: boolean;
};

function mapFixture(row: FixtureRow): WorkspaceFixture {
  return {
    id: row.id,
    tournamentId: row.tournament_id,
    tournamentName: row.tournament_name,
    leagueName: row.league_name,
    scheduledAt: row.scheduled_at,
    fixtureStatus: row.fixture_status,
    venue: row.venue,
    pitch: row.pitch,
    homeTeam: row.home_team_name,
    awayTeam: row.away_team_name,
    homeScore: row.home_score,
    awayScore: row.away_score,
    resultStatus: row.result_status,
    hasOpenDispute: row.has_open_dispute,
  };
}

export async function getWorkspaceFixtures(
  workspace: Workspace,
  mode: "all" | "upcoming" | "results" | "pending" = "all",
  limit = 200,
): Promise<WorkspaceFixture[]> {
  const supabase = await createServerClient();
  const { data, error } = await (
    supabase as unknown as {
      rpc: (
        name: string,
        args: Record<string, unknown>,
      ) => Promise<{
        data: FixtureRow[] | null;
        error: { message: string } | null;
      }>;
    }
  ).rpc("workspace_dashboard_fixtures", {
    p_workspace_type: workspace.type,
    p_workspace_id: workspace.id,
    p_mode: mode,
    p_limit: limit,
  });
  if (error) throw new Error("Could not load workspace fixtures.");
  return (data ?? []).map(mapFixture);
}

export async function getWorkspaceDashboard(
  _user: CurrentUser,
  workspace: Workspace,
): Promise<WorkspaceDashboardData> {
  const supabase = await createServerClient();
  const [upcomingFixtures, recentResults, pendingReviews, countsResult] =
    await Promise.all([
      getWorkspaceFixtures(workspace, "upcoming", 4),
      getWorkspaceFixtures(workspace, "results", 4),
      workspace.type === "league" ||
      workspace.type === "organization" ||
      workspace.type === "tournament"
        ? getWorkspaceFixtures(workspace, "pending", 4)
        : Promise.resolve([]),
      (
        supabase as unknown as {
          rpc: (
            name: string,
            args: Record<string, unknown>,
          ) => Promise<{
            data: WorkspaceCounts[] | null;
            error: { message: string } | null;
          }>;
        }
      ).rpc("workspace_dashboard_counts", {
        p_workspace_type: workspace.type,
        p_workspace_id: workspace.id,
      }),
    ]);
  if (countsResult.error) throw new Error("Could not load workspace metrics.");
  const counts = countsResult.data?.[0] ?? {
    active_athletes: 0,
    tournament_entries: 0,
    leagues_count: 0,
    active_tournaments: 0,
    registered_teams: 0,
    upcoming_fixtures: 0,
    approved_results: 0,
    pending_results: 0,
  };
  const activityResult = await (
    supabase as unknown as {
      rpc: (
        name: string,
        args: Record<string, unknown>,
      ) => Promise<{
        data:
          | {
              id: string;
              action: string;
              actor_name: string | null;
              created_at: string;
              entity_type: string;
              entity_id: string;
            }[]
          | null;
        error: { message: string } | null;
      }>;
    }
  ).rpc("workspace_recent_activity", {
    p_workspace_type: workspace.type,
    p_workspace_id: workspace.id,
    p_limit: 8,
  });
  if (activityResult.error)
    throw new Error("Could not load workspace activity.");
  const recentActivity: WorkspaceActivity[] = (activityResult.data ?? []).map(
    (row) => ({
      id: row.id,
      action: row.action,
      actorName: row.actor_name,
      createdAt: row.created_at,
      entityType: row.entity_type,
      entityId: row.entity_id,
    }),
  );

  let tournamentSummary: WorkspaceDashboardData["tournamentSummary"];
  let metrics: WorkspaceDashboardData["metrics"] = [];
  let tournaments: WorkspaceDashboardData["activeTournaments"] = [];
  let teams: WorkspaceDashboardData["teams"];
  let athleteCareer: WorkspaceDashboardData["athleteCareer"];

  if (workspace.type === "team") {
    const { data: registrations, error: registrationsError } = await supabase
      .from("tournament_registrations")
      .select("id, tournament:tournaments(id, name, start_date, status)")
      .eq("team_id", workspace.id)
      .in("status", ["pending", "approved"]);
    if (registrationsError)
      throw new Error("Could not load team tournament entries.");
    const rows = (registrations ?? []) as unknown as {
      tournament: {
        id: string;
        name: string;
        start_date: string;
        status: string;
      } | null;
    }[];
    tournaments = rows.flatMap((row) =>
      row.tournament &&
      ["registration_open", "in_progress"].includes(row.tournament.status)
        ? [
            {
              id: row.tournament.id,
              name: row.tournament.name,
              startDate: row.tournament.start_date,
              status: row.tournament.status,
            },
          ]
        : [],
    );
    metrics = [
      { label: "Active athletes", value: counts.active_athletes },
      { label: "Tournament entries", value: counts.tournament_entries },
      { label: "Upcoming fixtures", value: counts.upcoming_fixtures },
    ];
  } else if (workspace.type === "tournament") {
    const [tournamentResult, stagesResult, registrationsResult, rosterResult] =
      await Promise.all([
        supabase
          .from("tournaments")
          .select("id, name, start_date, status, league:leagues(name)")
          .eq("id", workspace.id)
          .maybeSingle(),
        supabase
          .from("tournament_stages")
          .select("id", { count: "exact", head: true })
          .eq("tournament_id", workspace.id),
        supabase
          .from("tournament_registrations")
          .select("id, team_id, status, team:teams(id, name, logo_url)")
          .eq("tournament_id", workspace.id)
          .in("status", ["pending", "approved"]),
        supabase
          .from("tournament_roster_entries")
          .select("id", { count: "exact", head: true })
          .eq("tournament_id", workspace.id)
          .in("status", ["pending", "accepted"]),
      ]);
    if (
      tournamentResult.error ||
      stagesResult.error ||
      registrationsResult.error ||
      rosterResult.error
    )
      throw new Error("Could not load tournament overview.");
    const tournament = tournamentResult.data;
    if (!tournament) notFound();
    const registrations = (registrationsResult.data ?? []) as unknown as {
      id: string;
      team_id: string;
      status: string;
      team: { id: string; name: string; logo_url: string | null } | null;
    }[];
    const approvedRegistrations = registrations.filter(
      (row) => row.status === "approved",
    );
    const pendingRegistrations = registrations.filter(
      (row) => row.status === "pending",
    );
    teams = registrations.flatMap((row) =>
      row.team
        ? [
            {
              id: row.team.id,
              name: row.team.name,
              logoUrl: row.team.logo_url,
              status: row.status,
            },
          ]
        : [],
    );
    const league = Array.isArray(tournament.league)
      ? tournament.league[0]
      : tournament.league;
    tournaments = [
      {
        id: tournament.id,
        name: tournament.name,
        startDate: tournament.start_date,
        status: tournament.status,
        leagueName: league?.name,
      },
    ];
    tournamentSummary = {
      stages: stagesResult.count ?? 0,
      rosterEntries: rosterResult.count ?? 0,
      pendingRegistrations: pendingRegistrations.length,
      approvedRegistrations: approvedRegistrations.length,
    };
    metrics = [
      { label: "Registered teams", value: approvedRegistrations.length },
      { label: "Pending registrations", value: pendingRegistrations.length },
      { label: "Upcoming fixtures", value: counts.upcoming_fixtures },
      { label: "Completed results", value: counts.approved_results },
      { label: "Reviews needed", value: counts.pending_results },
    ];
  } else if (workspace.type === "league" || workspace.type === "organization") {
    let leagueIds = [workspace.id];
    if (workspace.type === "organization") {
      const { data, error } = await supabase
        .from("leagues")
        .select("id")
        .eq("organization_id", workspace.id)
        .is("deleted_at", null);
      if (error) throw new Error("Could not load organisation leagues.");
      leagueIds = (data ?? []).map((row) => row.id);
    }
    const { data: tournamentRows, error: tournamentsError } = leagueIds.length
      ? await supabase
          .from("tournaments")
          .select(
            "id, name, start_date, status, deleted_at, league:leagues(name)",
          )
          .in("league_id", leagueIds)
          .is("deleted_at", null)
          .order("start_date")
          .limit(100)
      : {
          data: [] as {
            id: string;
            name: string;
            start_date: string;
            status: string;
            deleted_at: string | null;
            league: { name: string } | null;
          }[],
          error: null,
        };
    if (tournamentsError)
      throw new Error("Could not load workspace tournaments.");
    tournaments = (tournamentRows ?? [])
      .filter((row) =>
        ["registration_open", "in_progress"].includes(row.status),
      )
      .map((row) => ({
        id: row.id,
        name: row.name,
        startDate: row.start_date,
        status: row.status,
        leagueName: Array.isArray(row.league)
          ? row.league[0]?.name
          : row.league?.name,
      }));
    metrics = [
      ...(workspace.type === "organization"
        ? [{ label: "Leagues", value: counts.leagues_count }]
        : []),
      { label: "Active tournaments", value: counts.active_tournaments },
      { label: "Registered teams", value: counts.registered_teams },
      { label: "Upcoming fixtures", value: counts.upcoming_fixtures },
      { label: "Approved results", value: counts.approved_results },
      { label: "Pending result reviews", value: counts.pending_results },
    ];
  } else {
    const detail = await getAthleteDetail(workspace.id);
    if (!detail) notFound();
    athleteCareer = detail.careerTotals;
    const [membershipsResult, rosterResult] = await Promise.all([
      supabase.rpc("athlete_team_memberships", { p_athlete_id: workspace.id }),
      supabase
        .from("tournament_roster_entries")
        .select(
          "tournament_id, tournament:tournaments(id, name, start_date, status, league:leagues(name))",
        )
        .eq("athlete_id", workspace.id)
        .eq("status", "accepted")
        .limit(100),
    ]);
    if (membershipsResult.error || rosterResult.error)
      throw new Error("Could not load athlete career records.");
    const memberships = membershipsResult.data;
    const rosterRows = rosterResult.data;
    teams = (memberships ?? []).map((membership) => ({
      id: membership.team_id,
      name: membership.team_name,
      logoUrl: null,
      status: membership.status,
    }));
    const athleteTournaments = (rosterRows ?? []) as unknown as {
      tournament: {
        id: string;
        name: string;
        start_date: string;
        status: string;
        league: { name: string } | null;
      } | null;
    }[];
    tournaments = athleteTournaments.flatMap((row) =>
      row.tournament
        ? [
            {
              id: row.tournament.id,
              name: row.tournament.name,
              startDate: row.tournament.start_date,
              status: row.tournament.status,
              leagueName: row.tournament.league?.name,
            },
          ]
        : [],
    );
    metrics = [
      { label: "Career games", value: detail.careerTotals.gamesPlayed },
      { label: "Touchdowns", value: detail.careerTotals.touchdowns },
      {
        label: "Active teams",
        value: detail.teamMemberships.filter(
          (membership) => membership.status === "active",
        ).length,
      },
    ];
  }

  const dashboardUpcoming = upcomingFixtures.slice(
    0,
    workspace.type === "team" ? 1 : 4,
  );

  return {
    workspace,
    metrics,
    activeTournaments: tournaments
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
      .slice(0, 4),
    upcomingFixtures: dashboardUpcoming,
    recentResults,
    pendingReviews,
    athleteCareer,
    teams,
    recentActivity,
    tournamentSummary,
  };
}
