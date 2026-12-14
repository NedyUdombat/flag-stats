import Link from "next/link";
import { TeamLogo } from "@/containers/Admin/Teams/components/team-logo";
import type { AdminFixtureRow } from "@/features/fixtures/fixture.types";
import { fmtDateTime } from "@/utils/date";
import {
  DisputeBadge,
  FixtureStatusBadge,
  ResultStatusBadge,
  VoidedBadge,
} from "../fixture-badge";

const th =
  "border border-zs-line bg-zs-raised px-4 py-3 text-left font-display text-sm font-bold tracking-wider uppercase";
const td = "border border-zs-line px-4 py-3 align-top";

export function FixturesTable({
  fixtures,
  showTournament = true,
  variant = "default",
}: {
  fixtures: AdminFixtureRow[];
  showTournament?: boolean;
  variant?: "default" | "tournament";
}) {
  if (variant === "tournament") {
    return (
      <div className="overflow-hidden rounded-xl border border-white/5 bg-[#0b1019]/80">
        <div className="overflow-x-auto">
          <table className="w-full min-w-190 border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/5 bg-[#121824] font-data text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                <th scope="col" className="w-40 px-5 py-3 font-semibold">
                  WHEN
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  MATCH
                </th>
                <th
                  scope="col"
                  className="w-28 px-4 py-3 text-center font-semibold"
                >
                  SCORE
                </th>
                <th scope="col" className="w-40 px-5 py-3 font-semibold">
                  STATUS
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {fixtures.map((f) => (
                <tr key={f.id} className="transition-colors hover:bg-white/2.5">
                  <td className="px-5 py-4 align-middle">
                    <Link
                      href={`/admin/fixtures/${f.id}`}
                      className="font-data text-xs font-medium tabular-nums text-slate-300 transition-colors hover:text-accent-gold"
                    >
                      {fmtDateTime(f.scheduled_at)}
                    </Link>
                    {f.venue && (
                      <span className="mt-1 block truncate font-data text-[10px] uppercase tracking-wide text-slate-500">
                        {f.venue}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-4 align-middle">
                    <Link
                      href={`/admin/fixtures/${f.id}`}
                      className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <TeamLogo
                          name={f.home_team_name}
                          logoUrl={f.home_logo_url}
                        />
                        <span className="truncate font-display text-sm font-bold uppercase tracking-wide text-white">
                          {f.home_team_name}
                        </span>
                      </span>
                      <span className="font-data text-[10px] font-semibold uppercase tracking-widest text-slate-600">
                        VS
                      </span>
                      <span className="flex min-w-0 items-center justify-end gap-2.5">
                        <span className="truncate text-right font-display text-sm font-bold uppercase tracking-wide text-white">
                          {f.away_team_name}
                        </span>
                        <TeamLogo
                          name={f.away_team_name}
                          logoUrl={f.away_logo_url}
                        />
                      </span>
                    </Link>
                  </td>
                  <td className="px-4 py-4 text-center align-middle">
                    {f.result_status ? (
                      <span className="inline-flex flex-col items-center gap-1">
                        <span className="font-data text-base font-bold tabular-nums text-white">
                          {f.home_score} – {f.away_score}
                        </span>
                        <ResultStatusBadge
                          status={
                            f.result_status as
                              | "pending"
                              | "approved"
                              | "rejected"
                          }
                        />
                      </span>
                    ) : (
                      <span className="font-data text-sm text-slate-600">
                        —
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 align-middle">
                    <span className="flex flex-wrap gap-1.5">
                      {f.voided ? (
                        <VoidedBadge />
                      ) : (
                        <FixtureStatusBadge status={f.status} />
                      )}
                      {f.open_disputes > 0 && (
                        <DisputeBadge count={f.open_disputes} />
                      )}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-205 border-collapse border border-zs-line bg-zs-panel text-zs-ink">
        <thead>
          <tr>
            {["When", "Match", "Score", "Status"].map((h) => (
              <th key={h} scope="col" className={th}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {fixtures.map((f) => (
            <tr key={f.id} className="hover:bg-zs-raised/50">
              <td className={td}>
                <Link
                  href={`/admin/fixtures/${f.id}`}
                  className="font-data text-sm hover:text-zs-lime"
                >
                  {fmtDateTime(f.scheduled_at)}
                </Link>
                {showTournament && (
                  <span className="block font-data text-xs text-zs-muted">
                    {f.tournament_name}
                  </span>
                )}
                {f.venue && (
                  <span className="block font-data text-xs text-zs-muted">
                    {f.venue}
                  </span>
                )}
              </td>
              <td className={td}>
                <Link
                  href={`/admin/fixtures/${f.id}`}
                  className="flex items-center gap-3"
                >
                  <TeamLogo name={f.home_team_name} logoUrl={f.home_logo_url} />
                  <span className="font-display text-lg font-bold uppercase">
                    {f.home_team_name}
                  </span>
                  <span className="font-data text-xs text-zs-muted">vs</span>
                  <TeamLogo name={f.away_team_name} logoUrl={f.away_logo_url} />
                  <span className="font-display text-lg font-bold uppercase">
                    {f.away_team_name}
                  </span>
                </Link>
              </td>
              <td className={`${td} font-data tabular-nums`}>
                {f.result_status ? (
                  <span className="flex flex-col gap-1">
                    <span className="text-lg text-zs-ink">
                      {f.home_score} – {f.away_score}
                    </span>
                    <ResultStatusBadge
                      status={
                        f.result_status as "pending" | "approved" | "rejected"
                      }
                    />
                  </span>
                ) : (
                  <span className="text-zs-muted">—</span>
                )}
              </td>
              <td className={td}>
                <span className="flex flex-wrap gap-1.5">
                  {f.voided ? (
                    <VoidedBadge />
                  ) : (
                    <FixtureStatusBadge status={f.status} />
                  )}
                  {f.open_disputes > 0 && (
                    <DisputeBadge count={f.open_disputes} />
                  )}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
