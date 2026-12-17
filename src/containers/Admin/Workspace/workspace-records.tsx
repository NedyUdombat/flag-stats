import { MapPinIcon } from "lucide-react";
import Link from "next/link";
import type {
  Workspace,
  WorkspaceFixture,
} from "@/features/workspaces/workspace.types";

function dateLabel(value: string) {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  }).format(new Date(value));
}

export function WorkspaceRecords({
  workspace,
  fixtures,
  mode,
}: {
  workspace: Workspace;
  fixtures: WorkspaceFixture[];
  mode: "fixtures" | "results" | "reviews";
}) {
  const now = Date.now();
  const rows =
    mode === "results"
      ? fixtures
          .filter((fixture) => fixture.resultStatus === "approved")
          .sort((a, b) => Date.parse(b.scheduledAt) - Date.parse(a.scheduledAt))
      : mode === "reviews"
        ? fixtures
            .filter(
              (fixture) =>
                fixture.resultStatus === "pending" || fixture.hasOpenDispute,
            )
            .sort(
              (a, b) => Date.parse(a.scheduledAt) - Date.parse(b.scheduledAt),
            )
        : fixtures
            .filter(
              (fixture) =>
                Date.parse(fixture.scheduledAt) >= now && !fixture.resultStatus,
            )
            .sort(
              (a, b) => Date.parse(a.scheduledAt) - Date.parse(b.scheduledAt),
            );
  const athlete = workspace.type === "athlete";

  return (
    <div className="space-y-6">
      <header className="border-b border-zs-line pb-5">
        <p className="font-data text-[10px] uppercase tracking-[0.18em] text-accent-gold">
          {workspace.type} workspace · {workspace.name}
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold text-zs-ink">
          {mode === "results"
            ? "Results"
            : mode === "reviews"
              ? "Review queue"
              : "Fixtures"}
        </h1>
        <p className="mt-2 text-sm text-zs-muted">
          {mode === "results"
            ? "Approved official results in this workspace."
            : mode === "reviews"
              ? "Results awaiting review in this workspace."
              : "Scheduled upcoming fixtures in this workspace."}
        </p>
      </header>
      {rows.length ? (
        <div className="space-y-3">
          {rows.map((fixture) => (
            <Link
              key={fixture.id}
              href={
                athlete
                  ? `/fixtures/${fixture.id}`
                  : `/admin/fixtures/${fixture.id}`
              }
              className="block rounded-sm border border-white/8 bg-white/[0.02] p-4 transition hover:border-accent-gold/30"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zs-muted">
                <span>
                  {workspace.type === "organization"
                    ? `${fixture.leagueName} · `
                    : ""}
                  {fixture.tournamentName}
                </span>
                <time dateTime={fixture.scheduledAt}>
                  {dateLabel(fixture.scheduledAt)} ·{" "}
                  {fixture.resultStatus === "approved"
                    ? "Verified"
                    : fixture.fixtureStatus.replace("_", " ")}
                </time>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="min-w-0 flex-1 truncate font-semibold text-zs-ink">
                  {fixture.homeTeam}
                </span>
                <span className="font-display text-sm font-bold text-accent-gold">
                  {fixture.homeScore !== null && fixture.awayScore !== null
                    ? `${fixture.homeScore} – ${fixture.awayScore}`
                    : "VS"}
                </span>
                <span className="min-w-0 flex-1 truncate text-right font-semibold text-zs-ink">
                  {fixture.awayTeam}
                </span>
              </div>
              {mode === "reviews" ? (
                <p className="mt-2 text-xs font-semibold text-accent-gold">
                  {fixture.hasOpenDispute
                    ? "Open dispute"
                    : "Awaiting result verification"}
                </p>
              ) : null}
              {fixture.venue || fixture.pitch ? (
                <p className="mt-3 flex items-center gap-1.5 text-xs text-zs-muted">
                  <MapPinIcon className="size-3.5" />
                  {[
                    fixture.venue,
                    fixture.pitch ? `Pitch ${fixture.pitch}` : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              ) : null}
            </Link>
          ))}
        </div>
      ) : (
        <p className="rounded-sm border border-dashed border-white/10 px-4 py-8 text-sm text-zs-muted">
          {mode === "results"
            ? "No approved results are available yet."
            : mode === "reviews"
              ? "There are no pending result reviews."
              : "No upcoming fixtures have been scheduled."}
        </p>
      )}
    </div>
  );
}
