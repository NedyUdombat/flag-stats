import {
  ArrowUpRightIcon,
  MapPinIcon,
  TrophyIcon,
  UsersIcon,
} from "lucide-react";
import Link from "next/link";
import type {
  Workspace,
  WorkspaceDashboardData,
} from "@/features/workspaces/workspace.types";

function dateLabel(value: string) {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  }).format(new Date(value));
}

function FixtureList({
  title,
  fixtures,
  empty,
  viewHref,
  workspaceType,
}: {
  title: string;
  fixtures: WorkspaceDashboardData["upcomingFixtures"];
  empty: string;
  viewHref: string;
  workspaceType: Workspace["type"];
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between border-b border-zs-line pb-3">
        <h2 className="font-display text-xl font-bold text-zs-ink">{title}</h2>
        <Link
          href={viewHref}
          className="text-xs font-semibold text-accent-gold hover:underline"
        >
          View all
        </Link>
      </div>
      {fixtures.length ? (
        fixtures.map((fixture) => (
          <Link
            key={fixture.id}
            href={
              workspaceType === "athlete"
                ? `/fixtures/${fixture.id}`
                : `/admin/fixtures/${fixture.id}`
            }
            className="block rounded-sm border border-white/8 bg-white/[0.02] p-4 transition hover:border-accent-gold/30"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zs-muted">
              <span>
                {workspaceType === "organization"
                  ? `${fixture.leagueName} · `
                  : ""}
                {fixture.tournamentName}
              </span>
              <span>
                {dateLabel(fixture.scheduledAt)} ·{" "}
                {fixture.resultStatus === "approved"
                  ? "Verified"
                  : fixture.fixtureStatus.replace("_", " ")}
              </span>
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
        ))
      ) : (
        <p className="rounded-sm border border-dashed border-white/10 px-4 py-6 text-sm text-zs-muted">
          {empty}
        </p>
      )}
    </section>
  );
}

export function WorkspaceOverview({
  workspace,
  data,
}: {
  workspace: Workspace;
  data: WorkspaceDashboardData;
}) {
  const isTeam = workspace.type === "team";
  const isAthlete = workspace.type === "athlete";
  const quickActions =
    workspace.type === "team"
      ? [
          {
            label: "Manage team profile",
            href: `/admin/teams/${workspace.id}`,
          },
          {
            label: "View team fixtures",
            href: `/admin/teams/${workspace.id}/fixtures`,
          },
          {
            label: "Add or manage athletes",
            href: `/admin/teams/${workspace.id}?tab=members`,
          },
        ]
      : workspace.type === "league"
        ? [
            {
              label: "Manage league profile",
              href: `/admin/leagues/${workspace.id}`,
            },
            {
              label: "Manage tournaments",
              href: `/admin/leagues/${workspace.id}/tournaments`,
            },
            {
              label: "Review results",
              href: `/admin/leagues/${workspace.id}/reviews`,
            },
            {
              label: "View fixtures",
              href: `/admin/leagues/${workspace.id}/fixtures`,
            },
          ]
        : workspace.type === "organization"
          ? [
              {
                label: "Manage associated leagues",
                href: `/admin/organizations/${workspace.id}/leagues`,
              },
              {
                label: "View tournaments",
                href: `/admin/organizations/${workspace.id}/tournaments`,
              },
              {
                label: "Review results",
                href: `/admin/organizations/${workspace.id}/reviews`,
              },
            ]
          : [
              { label: "Manage profile and privacy", href: "/account" },
              {
                label: "View public athlete profile",
                href: workspace.publicHref ?? "/account",
              },
            ];
  return (
    <div className="space-y-7">
      <header className="space-y-4 border-b border-zs-line pb-6">
        <div>
          <p className="font-data text-[10px] uppercase tracking-[0.18em] text-accent-gold">
            {workspace.type} workspace
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-wide text-zs-ink">
            {isAthlete ? "Your sporting career" : `${workspace.name} overview`}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-zs-muted">
            {isAthlete
              ? "Your profile, teams, fixtures and verified performance record."
              : "A live overview of activity and competition records in this workspace."}
          </p>
        </div>
      </header>
      <section className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(150px,1fr))]">
        {data.metrics.map((metric) => (
          <div
            key={metric.label}
            className="min-w-0 rounded-sm border border-white/8 bg-white/[0.02] p-4"
          >
            <p className="text-xs text-zs-muted">{metric.label}</p>
            <p className="mt-2 font-display text-3xl font-bold tabular-nums text-zs-ink">
              {metric.value}
            </p>
          </div>
        ))}
      </section>
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold text-zs-ink">
          Quick actions
        </h2>
        <div className="w-full max-w-xl rounded-sm border border-white/8 bg-white/[0.02] p-2">
          {quickActions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="flex items-center justify-between gap-3 rounded-sm px-3 py-3 text-sm text-zs-ink transition hover:bg-white/5 hover:text-accent-gold"
            >
              {action.label}
              <ArrowUpRightIcon className="size-3.5 shrink-0" />
            </Link>
          ))}
        </div>
      </section>
      {data.activeTournaments.length ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between border-b border-zs-line pb-3">
            <h2 className="font-display text-xl font-bold text-zs-ink">
              {isAthlete ? "Tournament participation" : "Active tournaments"}
            </h2>
            <Link
              href={
                workspace.type === "team"
                  ? `/admin/teams/${workspace.id}?tab=tournaments`
                  : workspace.type === "league"
                    ? `/admin/leagues/${workspace.id}/tournaments`
                    : workspace.type === "organization"
                      ? `/admin/organizations/${workspace.id}/tournaments`
                      : (workspace.publicHref ?? "/account")
              }
              className="text-xs font-semibold text-accent-gold hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {data.activeTournaments.map((tournament) => (
              <div
                key={tournament.id}
                className="flex items-center gap-3 rounded-sm border border-white/8 p-4"
              >
                <TrophyIcon className="size-5 text-accent-gold" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-zs-ink">
                    {tournament.name}
                  </span>
                  <span className="text-xs text-zs-muted">
                    {tournament.leagueName ?? tournament.status} ·{" "}
                    {tournament.startDate}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </section>
      ) : null}
      {data.teams?.length ? (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-zs-ink">
            {isAthlete ? "Your teams" : "Teams"}
          </h2>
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
                <span className="text-xs text-zs-muted">{team.status}</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}
      {data.pendingReviews.length &&
      (workspace.type === "league" || workspace.type === "organization") ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between border-b border-zs-line pb-3">
            <h2 className="font-display text-xl font-bold text-zs-ink">
              Pending result reviews
            </h2>
            <Link
              href={
                workspace.type === "league"
                  ? `/admin/leagues/${workspace.id}/reviews`
                  : `/admin/organizations/${workspace.id}/reviews`
              }
              className="text-xs font-semibold text-accent-gold hover:underline"
            >
              Review queue
            </Link>
          </div>
          <div className="grid gap-2 md:grid-cols-2">
            {data.pendingReviews.map((fixture) => (
              <Link
                key={fixture.id}
                href={`/admin/fixtures/${fixture.id}`}
                className="rounded-sm border border-accent-gold/20 bg-accent-gold/[0.025] p-3 transition hover:border-accent-gold/40"
              >
                <p className="text-xs text-zs-muted">
                  {fixture.tournamentName}
                </p>
                <p className="mt-1 text-sm font-semibold text-zs-ink">
                  {fixture.homeTeam} vs {fixture.awayTeam}
                </p>
                <p className="mt-1 text-xs text-accent-gold">
                  {fixture.hasOpenDispute
                    ? "Open dispute"
                    : "Awaiting verification"}
                </p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
      <div className="grid gap-7 xl:grid-cols-2">
        <FixtureList
          title={isTeam ? "Next fixture" : "Upcoming fixtures"}
          fixtures={data.upcomingFixtures}
          empty="No upcoming fixtures have been scheduled."
          viewHref={
            workspace.type === "athlete"
              ? `/admin/athletes/${workspace.id}/fixtures`
              : workspace.type === "team"
                ? `/admin/teams/${workspace.id}/fixtures`
                : workspace.type === "league"
                  ? `/admin/leagues/${workspace.id}/fixtures`
                  : `/admin/organizations/${workspace.id}/fixtures`
          }
          workspaceType={workspace.type}
        />
        <FixtureList
          title="Recent approved results"
          fixtures={data.recentResults}
          empty="No approved results are available yet."
          viewHref={
            workspace.type === "athlete"
              ? `/admin/athletes/${workspace.id}/results`
              : workspace.type === "team"
                ? `/admin/teams/${workspace.id}/results`
                : workspace.type === "league"
                  ? `/admin/leagues/${workspace.id}/results`
                  : `/admin/organizations/${workspace.id}/results`
          }
          workspaceType={workspace.type}
        />
      </div>
      {data.athleteCareer ? (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-zs-ink">
            Career statistics
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {Object.entries(data.athleteCareer).map(([key, value]) => (
              <div key={key} className="rounded-sm border border-white/8 p-3">
                <p className="text-xs capitalize text-zs-muted">
                  {key.replace(/[A-Z]/g, (m) => ` ${m.toLowerCase()}`)}
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-zs-ink">
                  {value}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
