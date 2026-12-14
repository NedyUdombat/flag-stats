import { ArrowRight, ChevronDown } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/utils/cn";

export interface MatchResult {
  id: string;
  homeTeam: { name: string; logoUrl?: string };
  awayTeam: { name: string; logoUrl?: string };
  homeScore: number;
  awayScore: number;
  date: string;
}

export interface LeagueResultsGroup {
  id: string;
  leagueName: string;
  matches: MatchResult[];
}

interface RecentResultsProps {
  group: LeagueResultsGroup[] | null;
  className?: string;
}

function formatMatchDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "DATE TBC";

  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
    .format(date)
    .toUpperCase();
}

export function RecentResults({ group, className }: RecentResultsProps) {
  return (
    <div
      className={cn("rounded-2xl bg-neutral-covert p-4 shadow-2xl", className)}
    >
      <div className="mb-6 flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold tracking-tight text-white">
          Recent Results &amp; Scorecards
        </h2>

        <Link
          href="/fixtures"
          className="group inline-flex shrink-0 items-center gap-1.5 font-data text-xs font-semibold uppercase tracking-wider text-accent-gold hover:underline"
        >
          ALL RESULTS
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      {group?.length ? (
        <div className="space-y-3">
          {group.map((league, index) => (
            <details
              key={league.id}
              open={index === 0}
              className="group overflow-hidden rounded-xl border border-white/5 bg-[#121824]"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 bg-neutral-black px-5 py-4 transition-colors hover:bg-white/2 [&::-webkit-details-marker]:hidden">
                <div className="min-w-0">
                  <span className="block truncate font-data text-xs font-semibold uppercase tracking-widest text-accent-gold">
                    {league.leagueName}
                  </span>
                  <span className="mt-1 block font-data text-[10px] uppercase tracking-wider text-slate-500">
                    {league.matches.length}{" "}
                    {league.matches.length === 1 ? "MATCH" : "MATCHES"}
                  </span>
                </div>

                <ChevronDown className="size-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
              </summary>

              <div className="divide-y divide-white/5 border-t border-white/5 bg-[#0b1019]/60">
                {league.matches.length ? (
                  league.matches.map((match) => (
                    <div
                      key={match.id}
                      className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-3 py-5 text-center transition-colors hover:bg-white/2 sm:gap-4 sm:px-6"
                    >
                      <div className="flex min-w-0 items-center justify-end gap-2 sm:gap-3">
                        <span className="truncate font-sans text-xs font-bold tracking-wide text-white uppercase sm:text-sm">
                          {match.homeTeam.name}
                        </span>

                        <div className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-white/10 bg-neutral-gray-1 sm:size-10">
                          {match.homeTeam.logoUrl ? (
                            <Image
                              src={match.homeTeam.logoUrl}
                              alt={match.homeTeam.name}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <span className="font-display text-xs font-bold uppercase text-white">
                              {match.homeTeam.name.slice(0, 2)}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="min-w-20 px-1 sm:min-w-25 sm:px-2">
                        <div className="font-data text-base font-bold tracking-widest text-white sm:text-lg">
                          {match.homeScore} – {match.awayScore}
                        </div>
                        <div className="mt-0.5 font-data text-[9px] font-semibold uppercase tracking-wider text-slate-400 sm:text-[10px]">
                          {formatMatchDate(match.date)}
                        </div>
                      </div>

                      <div className="flex min-w-0 items-center justify-start gap-2 sm:gap-3">
                        <div className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-white/10 bg-neutral-gray-1 sm:size-10">
                          {match.awayTeam.logoUrl ? (
                            <Image
                              src={match.awayTeam.logoUrl}
                              alt={match.awayTeam.name}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <span className="font-display text-xs font-bold uppercase text-white">
                              {match.awayTeam.name.slice(0, 2)}
                            </span>
                          )}
                        </div>

                        <span className="truncate font-sans text-xs font-bold tracking-wide text-white uppercase sm:text-sm">
                          {match.awayTeam.name}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-center font-data text-xs uppercase tracking-wider text-slate-500">
                    No completed results available for this tournament
                  </div>
                )}
              </div>
            </details>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-white/5 bg-[#121824] py-10 text-center font-data text-xs uppercase tracking-wider text-slate-500">
          No recent league results available
        </div>
      )}
    </div>
  );
}
