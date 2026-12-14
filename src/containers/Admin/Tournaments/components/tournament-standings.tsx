import { Crown } from "lucide-react";

import { rankStandings } from "@/features/tournaments/standings/rank";
import type { Tiebreaker } from "@/features/tournaments/structure/structure.constants";
import type {
  PairResult,
  StandingRow,
} from "@/features/tournaments/structure/structure.types";

export function TournamentStandings({
  standings,
  pairs,
  tiebreakers,
}: {
  standings: StandingRow[];
  pairs: PairResult[];
  tiebreakers: Tiebreaker[];
}) {
  const ranked = rankStandings(standings, pairs, tiebreakers);

  const getQualification = (rank: number) => {
    if (rank <= 2) {
      return {
        indicator: "bg-accent-gold",
        label: "Bye week",
      };
    }

    if (rank <= 6) {
      return {
        indicator: "bg-emerald-500",
        label: "Playoffs",
      };
    }

    return {
      indicator: "bg-rose-500/50",
      label: "DNQ",
    };
  };

  return (
    <div className="overflow-hidden rounded-xl border border-white/5 bg-[#0b1019]/80">
      <div className="overflow-x-auto">
        <table className="w-full min-w-170 border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-white/5 font-sans text-[10px] font-semibold uppercase tracking-widest text-slate-500">
              <th scope="col" className="w-16 py-3 pl-5 pr-2 font-semibold">
                POS
              </th>
              <th scope="col" className="min-w-48 px-3 py-3 font-semibold">
                TEAM
              </th>
              <th
                scope="col"
                className="w-12 px-2 py-3 text-center font-semibold"
              >
                P
              </th>
              <th
                scope="col"
                className="w-12 px-2 py-3 text-center font-semibold"
              >
                W
              </th>
              <th
                scope="col"
                className="w-12 px-2 py-3 text-center font-semibold"
              >
                D
              </th>
              <th
                scope="col"
                className="w-12 px-2 py-3 text-center font-semibold"
              >
                L
              </th>
              <th
                scope="col"
                className="w-14 px-2 py-3 text-center font-semibold"
              >
                PF
              </th>
              <th
                scope="col"
                className="w-14 px-2 py-3 text-center font-semibold"
              >
                PA
              </th>
              <th
                scope="col"
                className="w-14 px-2 py-3 text-center font-semibold"
              >
                PD
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-white/5 font-sans">
            {ranked.map((row) => {
              const qualification = getQualification(row.rank);
              const champion = row.rank === 1;

              return (
                <tr
                  key={row.teamId}
                  className="group transition-colors hover:bg-white/2.5"
                >
                  <td className="py-3 pl-5 pr-2 font-sans text-sm font-semibold tabular-nums text-white">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`h-7 w-1 shrink-0 rounded-full ${qualification.indicator}`}
                        aria-hidden="true"
                      />
                      <span>
                        {String(row.rank).padStart(2, "0")}
                        {row.tied ? "*" : ""}
                      </span>
                    </div>
                  </td>

                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-sans text-sm font-bold uppercase tracking-wide text-white">
                        {row.teamName}
                      </span>

                      {champion && (
                        <span
                          title="Regular Season Champion"
                          // aria-label="Regular Season Champion"
                          className="inline-flex items-center text-accent-gold"
                        >
                          <Crown className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-2 py-3 text-center text-sm tabular-nums text-slate-300">
                    {row.gamesPlayed}
                  </td>
                  <td className="px-2 py-3 text-center text-sm tabular-nums text-slate-300">
                    {row.wins}
                  </td>
                  <td className="px-2 py-3 text-center text-sm tabular-nums text-slate-300">
                    {row.draws}
                  </td>
                  <td className="px-2 py-3 text-center text-sm tabular-nums text-slate-300">
                    {row.losses}
                  </td>
                  <td className="px-2 py-3 text-center text-sm tabular-nums text-slate-400">
                    {row.pointsFor}
                  </td>
                  <td className="px-2 py-3 text-center text-sm tabular-nums text-slate-400">
                    {row.pointsAgainst}
                  </td>
                  <td className="px-2 py-3 text-center text-sm tabular-nums text-slate-400">
                    {row.pointDifferential > 0
                      ? `+${row.pointDifferential}`
                      : row.pointDifferential}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/5 px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-accent-gold" />
          <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Bye week
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Playoffs
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-rose-500/50" />
          <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            DNQ
          </span>
        </div>

        {ranked.some((row) => row.tied) && (
          <span className="ml-auto font-sans text-[10px] text-slate-500">
            * Teams are level on applicable ranking criteria.
          </span>
        )}
      </div>
    </div>
  );
}
