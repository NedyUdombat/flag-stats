"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Panel } from "@/containers/Account/shared/panel";
import {
  buttonPrimary,
  buttonSecondary,
  fieldInput,
} from "@/containers/Account/styles";
import {
  advanceTournamentStageAction,
  assignStageTeamsAction,
  generateFixturesAction,
  generateNextKnockoutRoundAction,
  rotateJoinCodeAction,
} from "@/features/tournaments/actions/tournament-manage.actions";
import type { Database } from "@/types/database/types";

type Stage = Database["public"]["Tables"]["tournament_stages"]["Row"];
type Tournament = Database["public"]["Tables"]["tournaments"]["Row"];
type Team = { id: string; name: string; slug: string; logo_url: string | null };
type Assignment = {
  stage_id: string;
  team_id: string;
  group_label: string | null;
  seed: number | null;
  team_name: string;
};
type FixtureSummary = {
  stage_id: string;
  total_count: number;
  active_count: number;
  max_round: number;
};
type FixtureWorkspaceItem = {
  id: string;
  stage_id: string | null;
  round: number | null;
  match_no: number | null;
  scheduled_at: string;
  status: string;
  voided_at: string | null;
  venue: string | null;
  pitch: string | null;
  home_team_name: string;
  away_team_name: string;
};
type Standing = {
  stage_id: string;
  group_label: string | null;
  team_id: string;
  team_name: string;
  games_played: number;
  wins: number;
  draws: number;
  losses: number;
  points_for: number;
  points_against: number;
  point_differential: number;
  standings_points: number;
};

const GROUP_LABELS = ["A", "B", "C", "D", "E", "F", "G", "H"];

function formatFixtureDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  // Keep server and browser output identical during hydration.
  return `${date.toISOString().slice(0, 16).replace("T", " ")} UTC`;
}

export function StructureManagementContainer({
  tournament,
  stages,
  initialJoinCode,
  approvedTeams,
  assignments,
  standings,
  fixtureSummary,
  fixtures,
}: {
  tournament: Tournament;
  stages: Stage[];
  initialJoinCode: string | null;
  approvedTeams: Team[];
  assignments: Assignment[];
  standings: Standing[];
  fixtureSummary: FixtureSummary[];
  fixtures: FixtureWorkspaceItem[];
}) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const [joinCode] = useState(initialJoinCode);
  const [startDate, setStartDate] = useState(`${tournament.start_date}T09:00`);
  const [drafts, setDrafts] = useState<
    Record<string, Record<string, { group: string; seed: string }>>
  >(() => {
    const initial: Record<
      string,
      Record<string, { group: string; seed: string }>
    > = {};
    for (const row of assignments) {
      initial[row.stage_id] ??= {};
      initial[row.stage_id][row.team_id] = {
        group: row.group_label ?? "A",
        seed: String(row.seed ?? ""),
      };
    }
    return initial;
  });

  const assignmentsByStage = useMemo(() => {
    const map = new Map<string, Assignment[]>();
    for (const assignment of assignments)
      map.set(assignment.stage_id, [
        ...(map.get(assignment.stage_id) ?? []),
        assignment,
      ]);
    return map;
  }, [assignments]);

  async function runAction(
    action: () => Promise<{ status: string; message?: string }>,
  ) {
    setLoading(true);
    setMessage(null);
    const result = await action();
    setIsError(result.status !== "success");
    setMessage(
      result.message ??
        (result.status === "success"
          ? "Changes saved."
          : "The operation could not be completed."),
    );
    setLoading(false);
  }

  function updateAssignment(
    stageId: string,
    teamId: string,
    field: "group" | "seed",
    value: string,
  ) {
    setDrafts((current) => ({
      ...current,
      [stageId]: {
        ...(current[stageId] ?? {}),
        [teamId]: {
          group: current[stageId]?.[teamId]?.group ?? "A",
          seed: current[stageId]?.[teamId]?.seed ?? "",
          [field]: value,
        },
      },
    }));
  }

  function toggleTeam(stageId: string, teamId: string, checked: boolean) {
    setDrafts((current) => {
      const stageDraft = { ...(current[stageId] ?? {}) };
      if (checked)
        stageDraft[teamId] ??= {
          group: "A",
          seed: String(Object.keys(stageDraft).length + 1),
        };
      else {
        const remaining = Object.fromEntries(
          Object.entries(stageDraft).filter(([id]) => id !== teamId),
        );
        return { ...current, [stageId]: remaining };
      }
      return { ...current, [stageId]: stageDraft };
    });
  }

  async function saveAssignments(stage: Stage) {
    const selected = Object.entries(drafts[stage.id] ?? {}).map(
      ([team_id, value]) => ({
        team_id,
        group_label: stage.stage_type === "group" ? value.group : null,
        seed: value.seed.trim() ? Number(value.seed) : null,
      }),
    );
    await runAction(() =>
      assignStageTeamsAction(tournament.id, stage.id, selected),
    );
  }

  async function handleRotateCode() {
    setLoading(true);
    const result = await rotateJoinCodeAction(tournament.id);
    setIsError(result.status !== "success");
    setMessage(result.message ?? "Join code updated.");
    if (result.status === "success") window.location.reload();
    setLoading(false);
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-bold uppercase text-zs-ink">
          Competition Structure: {tournament.name}
        </h1>
        <p className="text-sm text-zs-muted">
          Assign approved teams, configure groups and seeds, and progress the
          competition.
        </p>
      </header>

      {message && (
        <p
          // role="status"
          className={`text-sm ${isError ? "text-zs-coral" : "text-zs-lime"}`}
        >
          {message}
        </p>
      )}

      {tournament.visibility === "private" && (
        <Panel
          title="Tournament Join Code"
          description="Only authorised tournament managers can view or rotate this code."
        >
          <div className="flex flex-wrap items-center gap-4">
            <div className="rounded-md border border-zs-line bg-zs-raised px-4 py-2 font-mono text-xl font-bold text-zs-ink">
              {joinCode ?? "No code generated"}
            </div>
            <button
              type="button"
              onClick={handleRotateCode}
              disabled={loading}
              className={buttonSecondary}
            >
              Rotate / Generate Code
            </button>
          </div>
        </Panel>
      )}

      <Panel
        title="Competition stages"
        description="Stages are processed in sequence order. Assignments are limited to approved tournament registrations."
      >
        <div className="space-y-6">
          {stages.map((stage) => {
            const stageAssignments = assignmentsByStage.get(stage.id) ?? [];
            const fixtureState = fixtureSummary.find(
              (item) => item.stage_id === stage.id,
            );
            const hasExistingFixtures = (fixtureState?.total_count ?? 0) > 0;
            const stageFixtures = fixtures.filter(
              (fixture) => fixture.stage_id === stage.id,
            );
            const selected = drafts[stage.id] ?? {};
            const config = (stage.config ?? {}) as Record<string, unknown>;
            const groupCount = Number(config.groups ?? 2);
            const nextStage = stages.find(
              (candidate) =>
                candidate.sequence_order === stage.sequence_order + 1 &&
                candidate.stage_type === "knockout",
            );
            return (
              <section
                key={stage.id}
                className="rounded-lg border border-zs-line bg-zs-panel p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-bold uppercase text-zs-ink">
                      {stage.sequence_order}. {stage.name}
                    </h3>
                    <p className="text-xs uppercase tracking-wide text-zs-muted">
                      {stage.stage_type.replaceAll("_", " ")} ·{" "}
                      {stageAssignments.length} assigned
                    </p>
                  </div>
                  {stage.stage_type === "round_robin" && (
                    <span className="text-xs text-zs-muted">
                      Uses all approved teams automatically.
                    </span>
                  )}
                </div>

                {(stage.stage_type === "group" ||
                  (stage.stage_type === "knockout" &&
                    stage.sequence_order === 1)) && (
                  <div className="mt-4 space-y-3">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[560px] text-sm">
                        <thead className="text-left text-xs uppercase tracking-wide text-zs-muted">
                          <tr>
                            <th className="pb-2">Team</th>
                            <th className="pb-2">Assign</th>
                            {stage.stage_type === "group" && (
                              <th className="pb-2">Group</th>
                            )}
                            <th className="pb-2">Seed</th>
                          </tr>
                        </thead>
                        <tbody>
                          {approvedTeams.map((team) => {
                            const value = selected[team.id];
                            return (
                              <tr
                                key={team.id}
                                className="border-t border-zs-line/70"
                              >
                                <td className="py-2 font-medium text-zs-ink">
                                  {team.name}
                                </td>
                                <td className="py-2">
                                  <input
                                    aria-label={`Assign ${team.name}`}
                                    type="checkbox"
                                    checked={!!value}
                                    disabled={loading}
                                    onChange={(event) =>
                                      toggleTeam(
                                        stage.id,
                                        team.id,
                                        event.target.checked,
                                      )
                                    }
                                  />
                                </td>
                                {stage.stage_type === "group" && (
                                  <td className="py-2">
                                    {value && (
                                      <select
                                        aria-label={`${team.name} group`}
                                        className={`${fieldInput} h-9 max-w-28`}
                                        value={value.group}
                                        onChange={(event) =>
                                          updateAssignment(
                                            stage.id,
                                            team.id,
                                            "group",
                                            event.target.value,
                                          )
                                        }
                                      >
                                        {GROUP_LABELS.slice(0, groupCount).map(
                                          (group) => (
                                            <option
                                              key={group}
                                              value={group}
                                            >{`Group ${group}`}</option>
                                          ),
                                        )}
                                      </select>
                                    )}
                                  </td>
                                )}
                                <td className="py-2">
                                  {value && (
                                    <input
                                      aria-label={`${team.name} seed`}
                                      className={`${fieldInput} h-9 max-w-24`}
                                      type="number"
                                      min="1"
                                      value={value.seed}
                                      onChange={(event) =>
                                        updateAssignment(
                                          stage.id,
                                          team.id,
                                          "seed",
                                          event.target.value,
                                        )
                                      }
                                    />
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    <button
                      type="button"
                      disabled={loading || Object.keys(selected).length < 2}
                      className={buttonPrimary}
                      onClick={() => saveAssignments(stage)}
                    >
                      Save team assignments
                    </button>
                    {stage.stage_type === "group" && (
                      <p className="text-xs text-zs-muted">
                        Configure {groupCount} groups. Each group must contain
                        at least two teams. The database validates full
                        assignment and registration eligibility.
                      </p>
                    )}
                  </div>
                )}

                {stage.stage_type === "round_robin" && (
                  <p className="mt-3 text-sm text-zs-muted">
                    Approved teams are included when fixtures are generated. No
                    manual stage assignment is required.
                  </p>
                )}
                <div className="mt-4 border-t border-zs-line pt-4">
                  {hasExistingFixtures ? (
                    <p className="text-sm text-zs-muted">
                      {fixtureState?.total_count} fixture records exist ·{" "}
                      {fixtureState?.active_count} active
                      {fixtureState?.max_round
                        ? ` · latest round ${fixtureState.max_round}`
                        : ""}
                      . Generation is disabled to prevent duplicate fixtures.
                      Review the fixture list below.
                    </p>
                  ) : (
                    <button
                      type="button"
                      disabled={
                        loading ||
                        (stage.stage_type !== "round_robin" &&
                          stageAssignments.length < 2)
                      }
                      className={buttonPrimary}
                      onClick={() =>
                        runAction(() =>
                          generateFixturesAction(
                            tournament.id,
                            stage.id,
                            new Date(startDate).toISOString(),
                          ),
                        )
                      }
                    >
                      Generate initial stage fixtures
                    </button>
                  )}
                </div>
                {stage.stage_type === "group" && nextStage && (
                  <div className="mt-5 border-t border-zs-line pt-4">
                    <p className="mb-2 text-sm text-zs-muted">
                      Qualification uses approved group-stage results and the
                      configured tiebreakers. A tie at the qualification
                      boundary blocks progression.
                    </p>
                    <button
                      type="button"
                      disabled={loading || stageAssignments.length === 0}
                      className={buttonSecondary}
                      onClick={() =>
                        runAction(() =>
                          advanceTournamentStageAction(tournament.id, stage.id),
                        )
                      }
                    >
                      Advance top teams to {nextStage.name}
                    </button>
                  </div>
                )}
                {stage.stage_type === "knockout" &&
                  stage.sequence_order > 1 && (
                    <div className="mt-3">
                      <p className="mb-2 text-xs font-bold uppercase tracking-wide text-zs-muted">
                        Qualified teams and bracket seeds
                      </p>
                      {stageAssignments.length === 0 ? (
                        <p className="text-sm text-zs-muted">
                          No teams have advanced into this stage yet.
                        </p>
                      ) : (
                        <ol className="space-y-1 text-sm text-zs-ink">
                          {[...stageAssignments]
                            .sort((a, b) => (a.seed ?? 999) - (b.seed ?? 999))
                            .map((assignment) => (
                              <li key={assignment.team_id}>
                                Seed {assignment.seed ?? "—"}:{" "}
                                {assignment.team_name}
                              </li>
                            ))}
                        </ol>
                      )}
                    </div>
                  )}
                <div className="mt-3">
                  <Link
                    href={`/admin/fixtures/new?tournament=${tournament.id}&stage=${stage.id}`}
                    className="text-xs font-semibold text-zs-coral hover:underline"
                  >
                    Schedule a fixture in this stage
                  </Link>
                </div>

                {stage.stage_type === "knockout" &&
                  stage.sequence_order === 1 && (
                    <p className="mt-2 text-xs text-zs-muted">
                      Seeds determine first-round pairing. Highest seeds receive
                      byes when the field is not a power of two.
                    </p>
                  )}

                {stage.stage_type === "knockout" &&
                  (fixtureState?.active_count ?? 0) > 0 && (
                    <div className="mt-4 border-t border-zs-line pt-4">
                      <label
                        htmlFor="start-date"
                        className="mb-2 block text-xs font-bold uppercase tracking-wide text-zs-muted"
                      >
                        Next round start
                      </label>
                      <input
                        id="start-date"
                        className={`${fieldInput} mb-3 max-w-xs`}
                        type="datetime-local"
                        value={startDate}
                        onChange={(event) => setStartDate(event.target.value)}
                      />
                      <button
                        type="button"
                        disabled={loading || !startDate}
                        className={buttonSecondary}
                        onClick={() =>
                          runAction(() =>
                            generateNextKnockoutRoundAction(
                              tournament.id,
                              stage.id,
                              new Date(startDate).toISOString(),
                            ),
                          )
                        }
                      >
                        Generate next knockout round
                      </button>
                    </div>
                  )}
                {stageFixtures.length > 0 && (
                  <div className="mt-5 border-t border-zs-line pt-4">
                    <h4 className="mb-3 text-xs font-bold uppercase tracking-wide text-zs-muted">
                      Existing fixtures ({stageFixtures.length})
                    </h4>
                    <div className="space-y-2">
                      {stageFixtures.map((fixture) => (
                        <div
                          key={fixture.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-zs-line/70 bg-zs-raised px-3 py-3"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-zs-ink">
                              {fixture.home_team_name}{" "}
                              <span className="text-zs-muted">vs</span>{" "}
                              {fixture.away_team_name}
                            </p>
                            <p className="mt-1 text-xs text-zs-muted">
                              {fixture.round
                                ? `Round ${fixture.round}`
                                : "Stage fixture"}
                              {fixture.match_no
                                ? ` · Match ${fixture.match_no}`
                                : ""}
                              {` · ${formatFixtureDateTime(fixture.scheduled_at)}`}
                              {fixture.venue ? ` · ${fixture.venue}` : ""}
                              {fixture.pitch ? ` · ${fixture.pitch}` : ""}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span
                              className={`rounded-sm px-2 py-1 text-[10px] font-bold uppercase tracking-wide ${fixture.voided_at || fixture.status === "cancelled" ? "bg-zs-coral/10 text-zs-coral" : fixture.status === "completed" ? "bg-zs-lime/10 text-zs-lime" : fixture.status === "in_progress" ? "bg-zs-amber/10 text-zs-amber" : "bg-zs-panel text-zs-muted"}`}
                            >
                              {fixture.voided_at
                                ? "Voided"
                                : fixture.status.replaceAll("_", " ")}
                            </span>
                            <Link
                              href={`/admin/fixtures/${fixture.id}`}
                              className="text-xs font-semibold text-zs-coral hover:underline"
                            >
                              Manage fixture
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </Panel>

      <Panel
        title="Stage standings"
        description="Standings shown here are based on approved results only."
      >
        {stages
          .filter(
            (stage) =>
              stage.stage_type === "group" ||
              stage.stage_type === "round_robin",
          )
          .map((stage) => {
            const rows = standings.filter((row) => row.stage_id === stage.id);
            return (
              <div key={stage.id} className="mb-5 last:mb-0">
                <h3 className="mb-2 font-bold uppercase text-zs-ink">
                  {stage.name}
                </h3>
                {rows.length === 0 ? (
                  <p className="text-sm text-zs-muted">
                    No standings are available yet.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[620px] text-sm">
                      <thead className="text-left text-xs uppercase text-zs-muted">
                        <tr>
                          <th className="py-2">Team</th>
                          <th>Group</th>
                          <th>GP</th>
                          <th>W</th>
                          <th>D</th>
                          <th>L</th>
                          <th>PF</th>
                          <th>PA</th>
                          <th>Pts</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((row) => (
                          <tr
                            key={row.team_id}
                            className="border-t border-zs-line/70"
                          >
                            <td className="py-2 font-medium text-zs-ink">
                              {row.team_name}
                            </td>
                            <td>{row.group_label ?? "—"}</td>
                            <td>{row.games_played}</td>
                            <td>{row.wins}</td>
                            <td>{row.draws}</td>
                            <td>{row.losses}</td>
                            <td>{row.points_for}</td>
                            <td>{row.points_against}</td>
                            <td className="font-bold">
                              {row.standings_points}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
      </Panel>
    </div>
  );
}
