import Link from "next/link";
import { Panel } from "@/containers/Account/shared/panel";
import { TournamentStandings } from "@/containers/Admin/Tournaments/components/tournament-standings";
import type { AdminFixtureRow } from "@/features/fixtures/fixture.types";
import type { Tiebreaker } from "@/features/tournaments/structure/structure.constants";
import type {
  PairResult,
  StandingRow,
} from "@/features/tournaments/structure/structure.types";

type Stage = {
  id: string;
  name: string;
  stage_type: string;
  sequence_order: number;
};
export type BracketMatch = AdminFixtureRow & {
  stage_id: string | null;
  round: number | null;
  match_no: number | null;
};

function Bracket({ matches }: { matches: BracketMatch[] }) {
  const rounds = new Map<number, BracketMatch[]>();
  for (const match of matches) {
    const round = match.round ?? 1;
    rounds.set(round, [...(rounds.get(round) ?? []), match]);
  }
  const ordered = [...rounds.entries()].sort(([a], [b]) => a - b);
  const maxRound = ordered.length ? ordered[ordered.length - 1][0] : 1;
  const label = (round: number) => {
    const remaining = maxRound - round;
    if (remaining === 0) return "Final";
    if (remaining === 1) return "Semi-finals";
    if (remaining === 2) return "Quarter-finals";
    return `Round of ${2 ** (remaining + 2)}`;
  };

  return (
    <div className="overflow-x-auto pb-2">
      <div className="flex min-h-[520px] min-w-max items-stretch gap-5">
        {ordered.map(([round, fixtures]) => (
          <div key={round} className="flex w-64 flex-col justify-around gap-4">
            <h4 className="text-center font-display text-xs font-bold uppercase tracking-widest text-accent-gold">
              {label(round)}
            </h4>
            {fixtures
              .sort((a, b) => (a.match_no ?? 0) - (b.match_no ?? 0))
              .map((match) => (
                <Link
                  key={match.id}
                  href={`/admin/fixtures/${match.id}`}
                  className="block border border-zs-line bg-zs-panel p-3 transition-colors hover:border-accent-gold/50"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-zs-line pb-2">
                    <span className="truncate font-display text-sm font-bold uppercase text-zs-ink">
                      {match.home_team_name}
                    </span>
                    <span className="font-data text-sm font-bold tabular-nums text-zs-ink">
                      {match.result_status ? match.home_score : "—"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-2">
                    <span className="truncate font-display text-sm font-bold uppercase text-zs-ink">
                      {match.away_team_name}
                    </span>
                    <span className="font-data text-sm font-bold tabular-nums text-zs-ink">
                      {match.result_status ? match.away_score : "—"}
                    </span>
                  </div>
                </Link>
              ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function TournamentStandingsTab({
  template,
  stages,
  standings,
  bracketMatches,
  pairs,
  tiebreakers,
}: {
  template: string;
  stages: Stage[];
  standings: (StandingRow & { stageId: string | null })[];
  bracketMatches: BracketMatch[];
  pairs: PairResult[];
  tiebreakers: Tiebreaker[];
}) {
  const hasGroups = template === "groups_knockout";
  const isKnockout = template === "knockout";
  const tableStages = stages.filter((stage) => stage.stage_type !== "knockout");
  const knockoutStages = stages.filter(
    (stage) => stage.stage_type === "knockout",
  );
  const rowsForStage = (stageId: string | null) =>
    standings.filter((row) => row.stageId === stageId);

  return (
    <div className="space-y-6">
      {isKnockout ? (
        <Panel
          title="Tournament bracket"
          description="Follow each team's route through the knockout rounds to the final."
        >
          {bracketMatches.length ? (
            <Bracket matches={bracketMatches} />
          ) : (
            <p className="text-sm text-zs-muted">
              The bracket will appear when fixtures have been generated.
            </p>
          )}
        </Panel>
      ) : (
        <>
          {tableStages.map((stage) => {
            const rows = rowsForStage(stage.id);
            const groups = hasGroups
              ? [
                  ...new Set(rows.map((row) => row.groupLabel ?? "Ungrouped")),
                ].sort()
              : [null];
            return (
              <Panel
                key={stage.id}
                title={hasGroups ? stage.name : "League table"}
                description={
                  hasGroups
                    ? "Group standings and qualification positions."
                    : "Tournament rankings based on completed, verified results."
                }
              >
                {groups.length === 0 || rows.length === 0 ? (
                  <p className="text-sm text-zs-muted">
                    Standings will appear as verified match results are
                    recorded.
                  </p>
                ) : (
                  <div className="space-y-5">
                    {groups.map((group) => {
                      const groupRows =
                        group === null
                          ? rows
                          : rows.filter(
                              (row) =>
                                (row.groupLabel ?? "Ungrouped") === group,
                            );
                      return (
                        <section key={group ?? stage.id} className="space-y-2">
                          {group !== null && (
                            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-accent-gold">
                              {group}
                            </h3>
                          )}
                          <TournamentStandings
                            standings={groupRows}
                            pairs={pairs}
                            tiebreakers={tiebreakers}
                          />
                        </section>
                      );
                    })}
                  </div>
                )}
              </Panel>
            );
          })}
          {hasGroups &&
            knockoutStages.map((stage) => {
              const matches = bracketMatches.filter(
                (match) => match.stage_id === stage.id,
              );
              return (
                <Panel
                  key={stage.id}
                  title={stage.name || "Knockout stage"}
                  description="Teams advancing from the groups compete for the championship."
                >
                  {matches.length ? (
                    <Bracket matches={matches} />
                  ) : (
                    <p className="text-sm text-zs-muted">
                      The knockout bracket will appear when its fixtures are
                      generated.
                    </p>
                  )}
                </Panel>
              );
            })}
          {!tableStages.length && !knockoutStages.length && (
            <Panel
              title="Standings"
              description="Tournament standings and progression."
            >
              <p className="text-sm text-zs-muted">
                The tournament structure has not been configured yet.
              </p>
            </Panel>
          )}
        </>
      )}
    </div>
  );
}
