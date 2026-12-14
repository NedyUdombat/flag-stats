import { ArrowRight, ChevronDown } from "lucide-react";
import Link from "next/link";
import StandingsTable, { type TeamStanding } from "@/components/standings";
import { cn } from "@/utils/cn";

export interface LeagueStandingsGroup {
  id: string;
  tournamentId: string;
  tournamentName: string;
  leagueName: string;
  slug?: string;
  standings: TeamStanding[];
}

interface FeaturedStandingsProps {
  group: LeagueStandingsGroup[] | null;
  highlightTeamId?: string;
  className?: string;
}

export function FeaturedStandings({
  group,
  highlightTeamId,
  className,
}: FeaturedStandingsProps) {
  const latestLeague = group?.[0];

  return (
    <div
      className={cn("rounded-2xl bg-neutral-covert p-4 shadow-2xl", className)}
    >
      <div className="mb-6 flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold tracking-tight text-white">
          Featured Standings
        </h2>

        <Link
          href={
            latestLeague?.slug ? `/leagues/${latestLeague.slug}` : "/leagues"
          }
          className="group inline-flex shrink-0 items-center gap-1.5 font-data text-xs font-semibold uppercase tracking-wider text-accent-gold hover:underline"
        >
          FULL TABLE
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      {group?.length ? (
        <div className="space-y-3">
          {group.map((league, index) => (
            <details
              key={league.tournamentId}
              open={index === 0}
              className="group overflow-hidden rounded-xl border border-white/5 bg-[#121824]"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 bg-neutral-black px-5 py-4 transition-colors hover:bg-white/2 [&::-webkit-details-marker]:hidden">
                <div className="min-w-0">
                  <span className="block truncate font-data text-xs font-semibold uppercase tracking-widest text-accent-gold">
                    {league.tournamentName}
                  </span>
                  <span className="mt-1 block truncate font-data text-[10px] uppercase tracking-wider text-slate-500">
                    {league.leagueName}
                  </span>
                </div>

                <ChevronDown className="size-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
              </summary>

              <div className="border-t border-white/5 bg-[#0b1019]/80 p-4">
                {league.standings.length ? (
                  <StandingsTable
                    rows={league.standings}
                    highlightTeamId={highlightTeamId}
                    compact
                  />
                ) : (
                  <div className="py-6 text-center font-data text-xs uppercase text-slate-500">
                    No standings records available
                  </div>
                )}
              </div>
            </details>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-white/5 bg-[#121824] py-10 text-center font-data text-xs uppercase tracking-wider text-slate-500">
          No league standings available yet
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-white/5 pt-4 font-data text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-accent-yellow" />
          <span>PLAY-OFF SEED</span>
        </div>

        <span className="h-3 w-px bg-white/10" aria-hidden />

        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-accent-blue" />
          <span>WILDCARD SEED</span>
        </div>

        <span className="h-3 w-px bg-white/10" aria-hidden />

        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-rose-500" />
          <span>DNQ</span>
        </div>
      </div>
    </div>
  );
}
