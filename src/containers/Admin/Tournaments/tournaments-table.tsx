import Link from "next/link";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/primitives/avatar";
import type { TournamentStatus } from "@/features/tournaments/tournament.constants";
import type { AdminTournamentRow } from "@/features/tournaments/tournament.types";
import { initials } from "@/lib/display";
import { getTournamentTint } from "@/lib/tints";
import { cn } from "@/utils/cn";
import { fmtDay, fmtRange } from "@/utils/date";
import { TournamentStatusBadge } from "./components/badges";

const _td = "border border-zs-line px-4 py-3";

const headings = ["Tournament", "Category", "Dates", "Teams", "Status"];

export function TournamentsTable({
  tournaments,
}: {
  tournaments: AdminTournamentRow[];
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.07] bg-transparent">
      <div className="overflow-x-auto">
        <table className="w-full min-w-160 border-collapse text-left">
          <thead>
            <tr className="border-b border-white/8">
              {headings.map((h) => (
                <th
                  key={h}
                  scope="col"
                  className="whitespace-nowrap px-5 py-4 font-data text-[11px] font-semibold uppercase tracking-[0.16em] text-white first:pl-6 last:pr-6"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-white/5.5">
            {tournaments.map((tournament) => {
              const fallbackTint = getTournamentTint(
                tournament.id || tournament.name || "default",
              );
              return (
                <tr
                  key={tournament.id}
                  className="group relative transition-colors duration-200 hover:bg-white/[0.035] focus-within:bg-white/[0.035]"
                >
                  <td className="px-5 py-4 pl-6">
                    <Link
                      href={`/admin/tournaments/${tournament.id}`}
                      aria-label={`View ${tournament.name}`}
                      className="absolute inset-0 z-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-zs-lime"
                    />

                    <div className="pointer-events-none relative z-10 flex items-center gap-3">
                      <Avatar className="size-10 rounded-sm">
                        <AvatarImage
                          src={tournament.logo_url ?? ""}
                          alt={`${tournament.name ?? "User"}'s avatar`}
                          className="size-full object-cover"
                        />
                        <AvatarFallback
                          className={cn(
                            "grid size-10 place-items-center rounded-sm font-sans text-xs font-bold",
                            fallbackTint,
                          )}
                        >
                          {initials(tournament.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="min-w-0">
                        <span className="block truncate font-sans text-sm font-bold uppercase tracking-wide text-zs-ink transition-colors group-hover:text-accent-gold">
                          {tournament.name}
                        </span>

                        <span className="mt-1 block truncate font-data text-xs text-zs-muted/80">
                          {tournament.league_name}
                        </span>
                      </span>
                    </div>
                  </td>
                  <td className="relative z-10 pointer-events-none whitespace-nowrap px-5 py-4 text-sm text-zs-muted">
                    {[
                      tournament.format,
                      tournament.gender_category,
                      tournament.age_group,
                    ].join(" · ")}
                  </td>
                  <td className="relative z-10 pointer-events-none whitespace-nowrap px-5 py-4 text-sm text-zs-muted">
                    <span className="block text-sm">
                      {tournament.start_date && tournament.end_date
                        ? fmtRange(tournament.start_date, tournament.end_date)
                        : fmtDay(tournament.start_date)}
                    </span>
                    <span className="block font-data text-xs text-zs-muted">
                      {tournament.season}
                      {tournament.is_one_day ? " · One day" : ""}
                    </span>
                  </td>
                  <td className="relative z-10 pointer-events-none px-5 py-4 font-data text-sm tabular-nums text-zs-ink">
                    {tournament.approved_teams}
                    {tournament.max_teams ? ` / ${tournament.max_teams}` : ""}
                    {tournament.pending_teams > 0 && (
                      <span className="ml-2 text-zs-amber">
                        {tournament.pending_teams} pending
                      </span>
                    )}
                  </td>
                  <td className="relative z-10 pointer-events-none whitespace-nowrap px-5 py-4 pr-6">
                    <TournamentStatusBadge
                      status={tournament.status as TournamentStatus}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
