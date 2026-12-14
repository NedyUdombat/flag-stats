import Link from "next/link";
import { Panel } from "@/containers/Account/shared/panel";
import { buttonPrimary } from "@/containers/Account/styles";
import { FixturesTable } from "@/containers/Admin/Fixtures/fixtures-table";
import type { AdminFixtureRow } from "@/features/fixtures/fixture.types";
import type { TournamentStatus } from "@/features/tournaments/tournament.constants";

type FixtureMeta = {
  id: string;
  stage_id: string | null;
  leg: number;
  round: number | null;
  match_no: number | null;
};
type Stage = {
  id: string;
  name: string;
  stage_type: string;
  sequence_order: number;
};

interface Props {
  tournamentId: string;
  status: TournamentStatus;
  deleted: boolean;
  fixtures: AdminFixtureRow[];
  fixtureStructure: FixtureMeta[];
  stages: Stage[];
  legs: number;
}

function roundName(round: number, maxRound: number) {
  const remaining = maxRound - round;
  if (remaining === 0) return "Final";
  if (remaining === 1) return "Semi-finals";
  if (remaining === 2) return "Quarter-finals";
  return remaining > 2 ? `Round of ${2 ** (remaining + 2)}` : `Round ${round}`;
}

export function TournamentFixturesTab({
  tournamentId,
  status,
  deleted,
  fixtures,
  fixtureStructure,
  stages,
  legs,
}: Props) {
  const canCreate =
    !deleted && (status === "registration_open" || status === "in_progress");
  const metadata = new Map(
    fixtureStructure.map((fixture) => [fixture.id, fixture]),
  );
  const stageMap = new Map(stages.map((stage) => [stage.id, stage]));
  const stageGroups = new Map<string, AdminFixtureRow[]>();

  for (const fixture of fixtures) {
    const stageId = metadata.get(fixture.id)?.stage_id ?? "unassigned";
    stageGroups.set(stageId, [...(stageGroups.get(stageId) ?? []), fixture]);
  }

  const orderedStageIds = [...stageGroups.keys()].sort((a, b) => {
    const aa = stageMap.get(a)?.sequence_order ?? Number.MAX_SAFE_INTEGER;
    const bb = stageMap.get(b)?.sequence_order ?? Number.MAX_SAFE_INTEGER;
    return bb - aa;
  });

  return (
    <Panel
      title="Fixtures"
      description="Every tournament match, its score and current status, organized by competition stage."
    >
      <div className="space-y-6">
        {canCreate && (
          <div className="flex justify-end">
            <Link
              href={`/admin/fixtures/new?tournament=${tournamentId}`}
              className={buttonPrimary}
            >
              New fixture
            </Link>
          </div>
        )}
        {fixtures.length === 0 ? (
          <p className="text-sm text-zs-muted">No fixtures yet.</p>
        ) : (
          orderedStageIds.map((stageId, stageIndex) => {
            const stage = stageMap.get(stageId);
            const stageFixtures = stageGroups.get(stageId) ?? [];
            const stageName =
              stage?.name ??
              (stageId === "unassigned"
                ? "Unassigned matches"
                : `Stage ${stageIndex + 1}`);
            const rounds = new Map<string, AdminFixtureRow[]>();
            for (const fixture of stageFixtures) {
              const meta = metadata.get(fixture.id);
              const roundKey = String(meta?.round ?? 0);
              rounds.set(roundKey, [...(rounds.get(roundKey) ?? []), fixture]);
            }
            const roundNumbers = [...rounds.keys()]
              .map(Number)
              .sort((a, b) => b - a);
            const isKnockout =
              stage?.stage_type === "knockout" ||
              /play.?off|knockout/i.test(stageName);
            const maxRound = Math.max(...roundNumbers);
            const isRoundRobin = [
              "round_robin",
              "league",
              "group",
              "group_stage",
              "groups_knockout",
            ].includes(stage?.stage_type ?? "");

            return (
              <section key={stageId} className="space-y-4">
                <div className="flex items-center gap-3 border-b border-zs-line pb-3">
                  <span className="h-5 w-1 rounded-full bg-accent-gold" />
                  <div>
                    <h3 className="font-display text-lg font-bold uppercase tracking-wide text-zs-ink">
                      {stage?.stage_type === "knockout"
                        ? "Playoffs"
                        : stageName}
                    </h3>
                    <p className="font-data text-[11px] uppercase tracking-wider text-zs-muted">
                      {stageFixtures.length}{" "}
                      {stageFixtures.length === 1 ? "match" : "matches"}
                      {isRoundRobin && legs === 2
                        ? " · Home and away"
                        : isRoundRobin
                          ? " · Round robin"
                          : ""}
                    </p>
                  </div>
                </div>
                {roundNumbers.map((round) => {
                  const matches = rounds.get(String(round)) ?? [];
                  const byLeg = new Map<number, AdminFixtureRow[]>();
                  for (const match of matches) {
                    const leg = metadata.get(match.id)?.leg ?? 1;
                    byLeg.set(leg, [...(byLeg.get(leg) ?? []), match]);
                  }
                  const legNumbers = [...byLeg.keys()].sort((a, b) => a - b);
                  return (
                    <div key={round} className="space-y-3">
                      <div className="flex items-center gap-3">
                        <h4 className="shrink-0 font-display text-sm font-bold uppercase tracking-wider text-accent-gold">
                          {isKnockout
                            ? roundName(round, maxRound)
                            : round > 0
                              ? `Round ${round}`
                              : "Matches"}
                        </h4>
                        <div className="h-px flex-1 bg-zs-line" />
                      </div>
                      {legNumbers.map((leg) => (
                        <div key={leg} className="space-y-2">
                          {isRoundRobin && legs > 1 && (
                            <p className="font-data text-[10px] font-semibold uppercase tracking-widest text-zs-muted">
                              Leg {leg}
                            </p>
                          )}
                          <FixturesTable
                            fixtures={byLeg.get(leg) ?? []}
                            showTournament={false}
                            variant="tournament"
                          />
                        </div>
                      ))}
                    </div>
                  );
                })}
              </section>
            );
          })
        )}
      </div>
    </Panel>
  );
}
