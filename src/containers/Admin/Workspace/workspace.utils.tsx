import {
  ArrowUpRightIcon,
  Building2Icon,
  CalendarDaysIcon,
  ChartNoAxesCombinedIcon,
  ListChecksIcon,
  PlusIcon,
  Settings2Icon,
  ShieldCheckIcon,
  TrophyIcon,
  UserRoundIcon,
  UsersIcon,
} from "lucide-react";
import Link from "next/link";
import type {
  Workspace,
  WorkspaceDashboardData,
  WorkspaceType,
} from "@/features/workspaces/workspace.types";

export type QuickAction = {
  label: string;
  description: string;
  href: string;
  Icon: typeof PlusIcon;
  primary?: boolean;
};

export function workspaceBase(type: WorkspaceType, id: string) {
  return `/admin/${type === "organization" ? "organizations" : `${type}s`}/${id}`;
}

export function getQuickActions(workspace: Workspace): QuickAction[] {
  const base = workspaceBase(workspace.type, workspace.id);
  switch (workspace.type) {
    case "athlete":
      return [
        {
          label: "Edit athlete profile",
          description: "Update profile details and playing information",
          href: `${base}/profile`,
          Icon: UserRoundIcon,
          primary: true,
        },
        {
          label: "View fixtures",
          description: "See upcoming and completed games",
          href: `${base}/fixtures`,
          Icon: CalendarDaysIcon,
        },
        {
          label: "View results",
          description: "Review verified game records",
          href: `${base}/results`,
          Icon: ChartNoAxesCombinedIcon,
        },
        {
          label: "Public athlete profile",
          description: "Open the athlete passport",
          href: workspace.publicHref ?? `/athletes`,
          Icon: ArrowUpRightIcon,
        },
      ];
    case "team":
      return [
        {
          label: "Manage team members",
          description: "Add athletes and manage membership",
          href: `${base}?tab=members`,
          Icon: UsersIcon,
          primary: true,
        },
        {
          label: "Manage tournament entries",
          description: "Review registrations and participation",
          href: `${base}?tab=tournaments`,
          Icon: TrophyIcon,
        },
        {
          label: "View fixtures",
          description: "See the team's match schedule",
          href: `${base}/fixtures`,
          Icon: CalendarDaysIcon,
        },
        {
          label: "Join a tournament",
          description: "Register this team for a competition",
          href: `${base}/join-tournament`,
          Icon: PlusIcon,
        },
        {
          label: "Edit team profile",
          description: "Update team details and identity",
          href: `${base}?tab=profile`,
          Icon: Settings2Icon,
        },
      ];
    case "league":
      return [
        {
          label: "Create tournament",
          description: "Set up a new competition",
          href: `/admin/tournaments/new?league=${workspace.id}`,
          Icon: PlusIcon,
          primary: true,
        },
        {
          label: "Manage tournaments",
          description: "View competitions under this league",
          href: `${base}/tournaments`,
          Icon: TrophyIcon,
        },
        {
          label: "Review results",
          description: "Verify submitted scores and disputes",
          href: `${base}/reviews`,
          Icon: ShieldCheckIcon,
        },
        {
          label: "View fixtures",
          description: "Browse league-wide fixtures",
          href: `${base}/fixtures`,
          Icon: CalendarDaysIcon,
        },
        {
          label: "Edit league profile",
          description: "Update league information",
          href: `${base}?tab=profile`,
          Icon: Settings2Icon,
        },
      ];
    case "organization":
      return [
        {
          label: "Create league",
          description: "Add a league to this organisation",
          href: "/admin/leagues/new",
          Icon: PlusIcon,
          primary: true,
        },
        {
          label: "Manage leagues",
          description: "View affiliated leagues",
          href: `${base}/leagues`,
          Icon: Building2Icon,
        },
        {
          label: "View tournaments",
          description: "Browse competitions across leagues",
          href: `${base}/tournaments`,
          Icon: TrophyIcon,
        },
        {
          label: "Review results",
          description: "Review competition results",
          href: `${base}/reviews`,
          Icon: ShieldCheckIcon,
        },
        {
          label: "View fixtures",
          description: "Browse fixtures across the organisation",
          href: `${base}/fixtures`,
          Icon: CalendarDaysIcon,
        },
      ];
    case "tournament":
      return [
        {
          label: "Create fixture",
          description: "Schedule a match in this tournament",
          href: `/admin/fixtures/new?tournament=${workspace.id}`,
          Icon: PlusIcon,
          primary: true,
        },
        {
          label: "Manage registrations",
          description: "Review participating teams",
          href: `${base}?tab=registrations`,
          Icon: UsersIcon,
        },
        {
          label: "Manage competition structure",
          description: "Configure stages, groups and progression",
          href: `${base}/structure`,
          Icon: ListChecksIcon,
        },
        {
          label: "Manage fixtures",
          description: "View and schedule tournament matches",
          href: `${base}?tab=fixtures`,
          Icon: CalendarDaysIcon,
        },
        {
          label: "Review standings",
          description: "Check the current competition table",
          href: `${base}?tab=standings`,
          Icon: ChartNoAxesCombinedIcon,
        },
      ];
  }
}

export function dateLabel(value: string) {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  }).format(new Date(value));
}

export function SectionHeading({
  title,
  href,
  action = "View all",
}: {
  title: string;
  href?: string;
  action?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-white/8 pb-3">
      <h2 className="font-sans text-lg font-bold text-zs-ink">{title}</h2>
      {href ? (
        <Link
          href={href}
          className="shrink-0 text-xs font-semibold text-accent-gold hover:underline"
        >
          {action}
        </Link>
      ) : null}
    </div>
  );
}

export function FixtureList({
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
      <SectionHeading title={title} href={viewHref} />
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
                  : fixture.fixtureStatus.replaceAll("_", " ")}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="min-w-0 flex-1 truncate text-sm font-semibold text-zs-ink">
                {fixture.homeTeam}
              </span>
              <span className="font-sans text-sm font-bold text-accent-gold">
                {fixture.homeScore !== null && fixture.awayScore !== null
                  ? `${fixture.homeScore} – ${fixture.awayScore}`
                  : "VS"}
              </span>
              <span className="min-w-0 flex-1 truncate text-right text-sm font-semibold text-zs-ink">
                {fixture.awayTeam}
              </span>
            </div>
            {fixture.venue || fixture.pitch ? (
              <p className="mt-3 text-xs text-zs-muted">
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

export function EmptyState({ children }: { children: string }) {
  return (
    <p className="rounded-sm border border-dashed border-white/10 px-4 py-5 text-sm text-zs-muted">
      {children}
    </p>
  );
}
