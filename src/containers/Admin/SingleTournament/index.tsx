import { ErrorState } from "@/containers/Admin/components/error-state";
import { RostersPanel } from "@/containers/Rosters/rosters-panel";
import { listAdminFixtures } from "@/features/fixtures/fixture.service";
import type { AdminFixtureRow } from "@/features/fixtures/fixture.types";
import { listRosterSummary } from "@/features/rosters/roster.service";
import type { RosterSummaryRow } from "@/features/rosters/roster.types";
import { listAdminTeams } from "@/features/teams/team.service";
import type { Tiebreaker } from "@/features/tournaments/structure/structure.constants";
import type { StandingRow } from "@/features/tournaments/structure/structure.types";
import type { TournamentStatus } from "@/features/tournaments/tournament.constants";
import {
  getTournamentFixtureStructure,
  getTournamentJoinCode,
  getTournamentPairResults,
  getTournamentStages,
  getTournamentStandings,
  listTournamentOptions,
  listTournamentRegistrations,
} from "@/features/tournaments/tournament.service";
import type { RegistrationRow } from "@/features/tournaments/tournament.types";
import type { CurrentUser } from "@/types/users/types";
import { isTournamentTab } from "./components/tournament-detail.constants";
import type {
  TournamentDetail,
  TournamentDetailSearchParams,
} from "./components/tournament-detail.types";
import { TournamentDetailBanners } from "./components/tournament-detail-banners";
import { TournamentDetailHeader } from "./components/tournament-detail-header";
import { TournamentEditView } from "./components/tournament-edit-view";
import { TournamentFixturesTab } from "./components/tournament-fixtures-tab";
import { TournamentProfilePanel } from "./components/tournament-profile-panel";
import { TournamentRegistrationTab } from "./components/tournament-reg-tab";
import { TournamentSettingsTab } from "./components/tournament-settings-tab";
import {
  type BracketMatch,
  TournamentStandingsTab,
} from "./components/tournament-standings-tab";

interface Props {
  tournament: TournamentDetail;
  user: CurrentUser;
  searchParams: TournamentDetailSearchParams;
  deleted: boolean;
}

type Stage = Awaited<ReturnType<typeof getTournamentStages>>[number];

export async function SingleTournamentDetailContainer({
  tournament,
  user,
  searchParams,
  deleted,
}: Props) {
  const tournamentId = tournament.id;
  const status = tournament.status as TournamentStatus;
  const activeTab = isTournamentTab(searchParams.tab)
    ? searchParams.tab
    : "profile";

  let registrations: RegistrationRow[] = [];
  let availableTeams: { id: string; name: string; logoUrl?: string | null }[] =
    [];
  let rosterSummary: RosterSummaryRow[] = [];
  let fixtures: AdminFixtureRow[] = [];
  let fixtureStructure: Awaited<
    ReturnType<typeof getTournamentFixtureStructure>
  > = [];
  let stages: Stage[] = [];
  let standings: (StandingRow & { stageId: string | null })[] = [];
  let pairResults: Awaited<ReturnType<typeof getTournamentPairResults>> = [];
  let joinCode: string | null = null;

  try {
    // Registration counts drive the header/banner and overview, so this shared
    // dataset is loaded for every tab. Other datasets remain tab-scoped.
    registrations = await listTournamentRegistrations(tournamentId);

    if (activeTab === "registrations") {
      const [code, teams] = await Promise.all([
        tournament.visibility === "private"
          ? getTournamentJoinCode(tournamentId)
          : Promise.resolve(null),
        listAdminTeams({ status: "active" }),
      ]);
      joinCode = code;
      const registeredIds = new Set(
        registrations
          .map((registration) => registration.team?.id)
          .filter(Boolean),
      );
      availableTeams = teams.rows
        .filter((team) => !registeredIds.has(team.id))
        .map((team) => ({
          id: team.id,
          name: team.name,
          logoUrl: team.logo_url ?? null,
        }));
    } else if (
      activeTab === "overview" &&
      tournament.visibility === "private"
    ) {
      joinCode = await getTournamentJoinCode(tournamentId);
    }

    if (activeTab === "fixtures") {
      const [fixtureResult, stageResult, structureResult] = await Promise.all([
        listAdminFixtures({ tournamentId, pageSize: 1000 }),
        getTournamentStages(tournamentId),
        getTournamentFixtureStructure(tournamentId),
      ]);
      fixtures = fixtureResult.rows;
      stages = stageResult;
      fixtureStructure = structureResult;
    }

    if (activeTab === "standings") {
      stages = await getTournamentStages(tournamentId);
      const [standingRows, pairRows] = await Promise.all([
        getTournamentStandings(tournamentId),
        getTournamentPairResults(tournamentId),
      ]);
      standings = standingRows as (StandingRow & { stageId: string | null })[];
      pairResults = pairRows;
      if (
        tournament.template === "knockout" ||
        tournament.template === "groups_knockout"
      ) {
        const [fixtureResult, structureResult] = await Promise.all([
          listAdminFixtures({ tournamentId, pageSize: 1000 }),
          getTournamentFixtureStructure(tournamentId),
        ]);
        const meta = new Map(structureResult.map((row) => [row.id, row]));
        fixtures = fixtureResult.rows;
        fixtureStructure = structureResult;
        // Attach structural fields used by the bracket renderer.
        fixtures = fixtures.map((fixture) => ({
          ...fixture,
          stage_id: meta.get(fixture.id)?.stage_id ?? null,
          round: meta.get(fixture.id)?.round ?? null,
          match_no: meta.get(fixture.id)?.match_no ?? null,
        })) as AdminFixtureRow[];
      }
    }

    if (activeTab === "rosters")
      rosterSummary = await listRosterSummary(tournamentId);
  } catch {
    return (
      <ErrorState description="Couldn't load this tournament. Refresh the page to try again." />
    );
  }

  const approved = registrations.filter(
    (registration) => registration.status === "approved",
  ).length;
  const pending = registrations.filter(
    (registration) => registration.status === "pending",
  ).length;
  const live = registrations.some(
    (registration) =>
      registration.status === "pending" || registration.status === "approved",
  );
  const bracketMatches = fixtures.map((fixture) => {
    const meta = fixtureStructure.find((row) => row.id === fixture.id);
    return {
      ...fixture,
      stage_id:
        meta?.stage_id ??
        ("stage_id" in fixture
          ? (fixture as AdminFixtureRow & { stage_id?: string | null }).stage_id
          : null),
      round:
        meta?.round ??
        ("round" in fixture
          ? (fixture as AdminFixtureRow & { round?: number | null }).round
          : null),
      match_no:
        meta?.match_no ??
        ("match_no" in fixture
          ? (fixture as AdminFixtureRow & { match_no?: number | null }).match_no
          : null),
    };
  });

  return (
    <div className="space-y-6">
      <TournamentDetailHeader
        tournament={tournament}
        deleted={deleted}
        status={status}
        live={live}
      />
      <TournamentDetailBanners
        searchParams={searchParams}
        tab={activeTab}
        status={status}
        pending={pending}
      />

      {activeTab === "profile" && (
        <TournamentProfilePanel
          tournament={tournament}
          approved={approved}
          joinCode={joinCode}
        />
      )}

      {activeTab === "registrations" && (
        <TournamentRegistrationTab
          tournamentId={tournamentId}
          registrations={registrations}
          status={status}
          joinCode={joinCode}
          deleted={deleted}
          tournamentVisibility={tournament.visibility}
          availableTeams={availableTeams}
        />
      )}

      {activeTab === "standings" && (
        <TournamentStandingsTab
          template={tournament.template}
          stages={stages}
          standings={standings}
          bracketMatches={bracketMatches as BracketMatch[]}
          pairs={pairResults}
          tiebreakers={(tournament.tiebreakers ?? []) as Tiebreaker[]}
        />
      )}

      {activeTab === "fixtures" && (
        <TournamentFixturesTab
          tournamentId={tournamentId}
          status={status}
          deleted={deleted}
          fixtures={fixtures}
          fixtureStructure={fixtureStructure}
          stages={stages}
          legs={tournament.legs ?? 1}
        />
      )}

      {activeTab === "rosters" && <RostersPanel summary={rosterSummary} />}
      {activeTab === "overview" && (
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-sm border border-white/10 bg-white/[0.02] p-4">
            <p className="text-xs text-zs-muted">Registered teams</p>
            <p className="mt-2 font-display text-3xl font-bold text-zs-ink">
              {registrations.length}
            </p>
          </div>
          <div className="rounded-sm border border-white/10 bg-white/[0.02] p-4">
            <p className="text-xs text-zs-muted">Approved registrations</p>
            <p className="mt-2 font-display text-3xl font-bold text-zs-ink">
              {approved}
            </p>
          </div>
          <div className="rounded-sm border border-white/10 bg-white/[0.02] p-4">
            <p className="text-xs text-zs-muted">Pending registrations</p>
            <p className="mt-2 font-display text-3xl font-bold text-zs-ink">
              {pending}
            </p>
          </div>
        </section>
      )}
      {activeTab === "settings" && (
        <>
          {!deleted && (
            <TournamentEditView
              tournament={tournament}
              user={user}
              options={await listTournamentOptions()}
            />
          )}
          <TournamentSettingsTab
            tournament={tournament}
            deleted={deleted}
            user={user}
          />
        </>
      )}
    </div>
  );
}
