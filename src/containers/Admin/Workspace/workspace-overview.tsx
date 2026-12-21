import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  ClipboardCheckIcon,
  TrophyIcon,
  UsersIcon,
} from "lucide-react";
import Link from "next/link";
import type {
  Workspace,
  WorkspaceDashboardData,
} from "@/features/workspaces/workspace.types";
import {
  dateLabel,
  EmptyState,
  FixtureList,
  getQuickActions,
  SectionHeading,
  workspaceBase,
} from "./workspace.utils";

export function WorkspaceOverview({
  workspace,
  data,
}: {
  workspace: Workspace;
  data: WorkspaceDashboardData;
}) {
  const actions = getQuickActions(workspace);
  const base = workspaceBase(workspace.type, workspace.id);
  const isAthlete = workspace.type === "athlete";
  const isTournament = workspace.type === "tournament";
  const isTeam = workspace.type === "team";

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <h1 className="font-sans text-2xl font-bold tracking-tight text-zs-ink">
            {isAthlete ? "Your sporting career" : workspace.name}
          </h1>
        </div>
        {workspace.location ? (
          <p className="text-xs text-zs-muted">{workspace.location}</p>
        ) : null}
      </header>

      <section
        className="grid gap-3 grid-cols-[repeat(auto-fit,minmax(145px,1fr))]"
        aria-label="Workspace summary"
      >
        {data.metrics.map((metric) => (
          <div
            key={metric.label}
            className="min-w-0 border-b border-white/10 px-1 py-3"
          >
            <p className="text-xs text-zs-muted">{metric.label}</p>
            <p className="mt-2 font-sans text-3xl font-bold tabular-nums tracking-tight text-zs-ink">
              {metric.value}
            </p>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_350px]">
        <div className="min-w-0 space-y-8">
          {isTournament ? (
            <section className="space-y-3">
              <SectionHeading
                title="Competition snapshot"
                href={`${base}?tab=settings`}
                action="Tournament settings"
              />
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-sm border border-white/8 p-4">
                  <p className="text-xs text-zs-muted">Tournament status</p>
                  <p className="mt-2 text-sm font-semibold capitalize text-zs-ink">
                    {workspace.tournamentMeta?.status?.replaceAll("_", " ") ??
                      "Not set"}
                  </p>
                </div>
                <div className="rounded-sm border border-white/8 p-4">
                  <p className="text-xs text-zs-muted">Format</p>
                  <p className="mt-2 text-sm font-semibold text-zs-ink">
                    {workspace.tournamentMeta?.format ?? "Not set"}
                  </p>
                </div>
                <div className="rounded-sm border border-white/8 p-4">
                  <p className="text-xs text-zs-muted">Category</p>
                  <p className="mt-2 text-sm font-semibold text-zs-ink">
                    {[
                      workspace.tournamentMeta?.gender_category,
                      workspace.tournamentMeta?.age_group,
                    ]
                      .filter(Boolean)
                      .join(" · ") || "Not set"}
                  </p>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-sm border border-white/8 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-zs-ink">Stages</p>
                    <span className="text-lg font-bold tabular-nums text-zs-ink">
                      {data.tournamentSummary?.stages ?? 0}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zs-muted">
                    Configured competition phases
                  </p>
                </div>
                <div className="rounded-sm border border-white/8 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-zs-ink">
                      Roster entries
                    </p>
                    <span className="text-lg font-bold tabular-nums text-zs-ink">
                      {data.tournamentSummary?.rosterEntries ?? 0}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zs-muted">
                    Athletes submitted across registered teams
                  </p>
                </div>
              </div>
              {(data.tournamentSummary?.pendingRegistrations ?? 0) > 0 ? (
                <Link
                  href={`${base}?tab=registrations`}
                  className="flex items-center justify-between gap-3 rounded-sm border border-accent-gold/25 bg-accent-gold/[0.04] p-3 transition hover:border-accent-gold/45"
                >
                  <span className="flex items-center gap-2 text-sm font-semibold text-zs-ink">
                    <ClipboardCheckIcon className="size-4 text-accent-gold" />
                    Registrations awaiting review
                  </span>
                  <span className="font-sans text-lg font-bold tabular-nums text-accent-gold">
                    {data.tournamentSummary?.pendingRegistrations}
                  </span>
                </Link>
              ) : null}
            </section>
          ) : null}

          {!isTournament && data.activeTournaments.length ? (
            <section className="space-y-3">
              <SectionHeading
                title={
                  isAthlete
                    ? "Tournament participation"
                    : workspace.type === "team"
                      ? "Tournament participation"
                      : "Active tournaments"
                }
                href={
                  workspace.type === "team"
                    ? `${base}?tab=tournaments`
                    : workspace.type === "league" ||
                        workspace.type === "organization"
                      ? `${base}/tournaments`
                      : undefined
                }
              />
              <div className="grid gap-3 md:grid-cols-2">
                {data.activeTournaments.map((tournament) => (
                  <Link
                    key={tournament.id}
                    href={`/admin/tournaments/${tournament.id}`}
                    className="flex items-center gap-3 rounded-sm border border-white/8 p-4 transition hover:border-accent-gold/30"
                  >
                    <TrophyIcon className="size-5 shrink-0 text-accent-gold" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-zs-ink">
                        {tournament.name}
                      </span>
                      <span className="text-xs text-zs-muted">
                        {tournament.leagueName ?? tournament.status} ·{" "}
                        {tournament.startDate || "Date TBC"}
                      </span>
                    </span>
                    <ArrowUpRightIcon className="size-4 text-zs-muted" />
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {data.teams?.length ? (
            <section className="space-y-3">
              <SectionHeading
                title={isAthlete ? "Your teams" : "Participating teams"}
                href={isAthlete ? undefined : `${base}?tab=registrations`}
              />
              <div className="grid gap-2 sm:grid-cols-2">
                {data.teams.map((team) => (
                  <div
                    key={team.id}
                    className="flex items-center gap-3 rounded-sm border border-white/8 p-3"
                  >
                    <UsersIcon className="size-4 text-zs-muted" />
                    <span className="min-w-0 flex-1 truncate text-sm text-zs-ink">
                      {team.name}
                    </span>
                    <span className="text-xs capitalize text-zs-muted">
                      {team.status}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {data.pendingReviews.length > 0 &&
          (workspace.type === "league" ||
            workspace.type === "organization" ||
            isTournament) ? (
            <section className="space-y-3">
              <SectionHeading
                title="Needs attention"
                href={
                  workspace.type === "league"
                    ? `${base}/reviews`
                    : workspace.type === "organization"
                      ? `${base}/reviews`
                      : `${base}?tab=fixtures`
                }
                action="Open review queue"
              />
              <div className="space-y-2">
                {data.pendingReviews.map((fixture) => (
                  <Link
                    key={fixture.id}
                    href={`/admin/fixtures/${fixture.id}`}
                    className="flex items-center justify-between gap-3 rounded-sm border border-accent-gold/20 bg-accent-gold/[0.025] p-3 transition hover:border-accent-gold/40"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-zs-ink">
                        {fixture.homeTeam} vs {fixture.awayTeam}
                      </span>
                      <span className="text-xs text-zs-muted">
                        {fixture.tournamentName}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs text-accent-gold">
                      {fixture.hasOpenDispute
                        ? "Open dispute"
                        : "Awaiting review"}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          <div className="grid gap-8 2xl:grid-cols-2">
            <FixtureList
              title={isTeam ? "Next fixture" : "Upcoming fixtures"}
              fixtures={data.upcomingFixtures}
              empty="No upcoming fixtures have been scheduled."
              viewHref={
                workspace.type === "athlete"
                  ? `${base}/fixtures`
                  : workspace.type === "team"
                    ? `${base}/fixtures`
                    : workspace.type === "league"
                      ? `${base}/fixtures`
                      : workspace.type === "organization"
                        ? `${base}/fixtures`
                        : `${base}?tab=fixtures`
              }
              workspaceType={workspace.type}
            />
            <FixtureList
              title="Recent approved results"
              fixtures={data.recentResults}
              empty="No approved results are available yet."
              viewHref={
                workspace.type === "athlete"
                  ? `${base}/results`
                  : workspace.type === "team"
                    ? `${base}/results`
                    : workspace.type === "league"
                      ? `${base}/results`
                      : workspace.type === "organization"
                        ? `${base}/results`
                        : `${base}?tab=fixtures`
              }
              workspaceType={workspace.type}
            />
          </div>

          {data.athleteCareer ? (
            <section className="space-y-3">
              <SectionHeading
                title="Career statistics"
                href={workspace.publicHref}
              />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {Object.entries(data.athleteCareer).map(([key, value]) => (
                  <div
                    key={key}
                    className="rounded-sm border border-white/8 p-3"
                  >
                    <p className="text-xs capitalize text-zs-muted">
                      {key.replace(/[A-Z]/g, (m) => ` ${m.toLowerCase()}`)}
                    </p>
                    <p className="mt-1 font-sans text-2xl font-bold tabular-nums text-zs-ink">
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <section className="space-y-3">
            <SectionHeading title="Recent activity" />
            <div className="divide-y divide-white/8 border-y border-white/8">
              {data.recentActivity.length ? (
                data.recentActivity.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-zs-ink">
                        {activity.action
                          .replaceAll(".", " ")
                          .replaceAll("_", " ")}
                      </p>
                      <p className="mt-1 text-xs text-zs-muted">
                        {activity.actorName ?? "System"} ·{" "}
                        {activity.entityType.replaceAll("_", " ")}
                      </p>
                    </div>
                    <time className="shrink-0 text-xs text-zs-muted">
                      {dateLabel(activity.createdAt)}
                    </time>
                  </div>
                ))
              ) : (
                <EmptyState>
                  No recent activity has been recorded for this workspace.
                </EmptyState>
              )}
            </div>
          </section>
        </div>

        <aside className="min-w-0 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-lg font-bold text-zs-ink">
              Quick actions
            </h2>
            <span className="text-xs text-zs-muted">
              {actions.length} actions
            </span>
          </div>
          <div className="space-y-1 xl:sticky xl:top-24">
            {actions.map(({ label, description, href, Icon, primary }) => (
              <Link
                key={`${label}:${href}`}
                href={href}
                className={`group flex items-start gap-3 rounded-sm border p-3 transition ${primary ? "border-accent-gold/35 bg-accent-gold/[0.07] hover:bg-accent-gold/[0.11]" : "border-transparent hover:border-white/8 hover:bg-white/[0.03]"}`}
              >
                <span
                  className={`mt-0.5 grid size-9 shrink-0 place-items-center rounded-sm ${primary ? "bg-accent-gold text-zs-lime-ink" : "bg-white/[0.05] text-accent-gold"}`}
                >
                  <Icon className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-zs-ink">
                    {label}
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-zs-muted">
                    {description}
                  </span>
                </span>
                <ArrowRightIcon className="mt-1 size-4 shrink-0 text-zs-muted transition group-hover:translate-x-0.5 group-hover:text-accent-gold" />
              </Link>
            ))}
          </div>
          {data.pendingReviews.length ? (
            <Link
              href={
                workspace.type === "league"
                  ? `${base}/reviews`
                  : workspace.type === "organization"
                    ? `${base}/reviews`
                    : `${base}?tab=fixtures`
              }
              className="flex items-center gap-3 rounded-sm border border-accent-gold/20 bg-accent-gold/[0.04] p-3"
            >
              <ClipboardCheckIcon className="size-5 text-accent-gold" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-zs-ink">
                  Review queue
                </span>
                <span className="text-xs text-zs-muted">
                  {data.pendingReviews.length} items in this snapshot
                </span>
              </span>
              <ArrowUpRightIcon className="size-4 text-zs-muted" />
            </Link>
          ) : null}
        </aside>
      </section>
    </div>
  );
}
