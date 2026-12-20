import { ArrowUpRightIcon } from "lucide-react";
import Link from "next/link";
import type { Workspace } from "@/features/workspaces/workspace.types";
import { canCreateAthleteForOthers } from "@/lib/permissions/athletes";
import { canCreateLeagueShell } from "@/lib/permissions/leagues";
import { canCreateTeamShell } from "@/lib/permissions/teams";
import { canCreateTournament } from "@/lib/permissions/tournaments";
import type { CurrentUser } from "@/types/users/types";
import {
  groups,
  type HomeTab,
  platformTools,
  tabs,
} from "./workspace.constants";

function isHomeTab(value: string | undefined): value is HomeTab {
  return tabs.some((tab) => tab.id === value) || value === "platform";
}

export function WorkspaceLobby({
  workspaces,
  platformAdmin,
  user,
  tab: requestedTab,
}: {
  workspaces: Workspace[];
  platformAdmin: boolean;
  user: CurrentUser;
  tab?: string;
}) {
  const tab: HomeTab =
    isHomeTab(requestedTab) && (requestedTab !== "platform" || platformAdmin)
      ? requestedTab
      : (tabs.find((item) =>
          workspaces.some(
            (workspace) => workspace.type === item.id.slice(0, -1),
          ),
        )?.id ?? "teams");
  const selectedGroup = groups.find((group) => group.tab === tab);
  const rows = selectedGroup
    ? workspaces.filter((workspace) => workspace.type === selectedGroup.type)
    : [];
  const createHref =
    tab === "teams" && canCreateTeamShell(user)
      ? "/admin/teams/new"
      : tab === "leagues" && canCreateLeagueShell(user)
        ? "/admin/leagues/new"
        : tab === "tournaments" && canCreateTournament(user)
          ? "/admin/tournaments/new"
          : tab === "athletes" && canCreateAthleteForOthers(user)
            ? "/admin/athletes/new"
            : null;

  return (
    <div className="space-y-7">
      <header className="border-b border-zs-line pb-5">
        <p className="font-data text-[10px] uppercase tracking-[0.18em] text-accent-gold">
          Flagstats workspace
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold text-zs-ink">
          Workspace Home
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-zs-muted">
          Choose what you want to manage, then open its dedicated workspace.
        </p>
      </header>

      <nav
        aria-label="Workspace categories"
        className="flex gap-2 overflow-x-auto border-b border-zs-line pb-3"
      >
        {tabs.map((item) => {
          const active = tab === item.id;
          return (
            <Link
              key={item.id}
              href={`/admin?tab=${item.id}`}
              aria-current={active ? "page" : undefined}
              className={`shrink-0 rounded-sm px-3.5 py-2 font-sans text-sm transition-colors ${active ? "bg-accent-gold text-zs-lime-ink" : "text-zs-muted hover:bg-white/[0.04] hover:text-zs-ink"}`}
            >
              {item.label}
            </Link>
          );
        })}
        {platformAdmin ? (
          <Link
            href="/admin?tab=platform"
            aria-current={tab === "platform" ? "page" : undefined}
            className={`shrink-0 rounded-sm px-3.5 py-2 font-sans text-sm transition-colors ${tab === "platform" ? "bg-accent-gold text-zs-lime-ink" : "text-zs-muted hover:bg-white/[0.04] hover:text-zs-ink"}`}
          >
            Platform administration
          </Link>
        ) : null}
      </nav>

      {tab === "platform" && platformAdmin ? (
        <section className="space-y-3">
          <div>
            <h2 className="font-display text-xl font-bold text-zs-ink">
              Platform administration
            </h2>
            <p className="mt-1 text-sm text-zs-muted">
              Platform-wide tools, separate from the entity workspaces you
              manage.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {platformTools.map(({ href, label, description, Icon }) => (
              <Link
                key={href}
                href={href}
                className="group flex min-h-24 items-center gap-3 rounded-sm border border-white/8 p-4 transition hover:border-accent-gold/35 hover:bg-white/[0.02]"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-sm bg-white/5 text-accent-gold">
                  <Icon className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-zs-ink">
                    {label}
                  </span>
                  <span className="mt-1 block text-xs text-zs-muted">
                    {description}
                  </span>
                </span>
                <ArrowUpRightIcon className="size-4 text-zs-muted transition group-hover:text-accent-gold" />
              </Link>
            ))}
          </div>
        </section>
      ) : selectedGroup ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between border-b border-zs-line pb-2">
            <div>
              <h2 className="font-display text-xl font-bold text-zs-ink">
                {selectedGroup.title}
              </h2>
              <p className="mt-1 text-sm text-zs-muted">
                Select an entity to open its workspace.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-data text-xs tabular-nums text-zs-muted">
                {rows.length}
              </span>
              {createHref ? (
                <Link
                  href={createHref}
                  className="inline-flex min-h-9 items-center gap-2 rounded-sm border border-accent-gold/30 px-3 text-sm text-accent-gold transition hover:bg-accent-gold/8"
                >
                  <span aria-hidden>+</span> Create {selectedGroup.singular}
                </Link>
              ) : null}
            </div>
          </div>
          {rows.length ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {rows.map((workspace) => (
                <Link
                  key={`${workspace.type}:${workspace.id}`}
                  href={workspace.href}
                  className="group flex min-h-24 items-center gap-3 rounded-sm border border-white/8 p-4 transition hover:border-accent-gold/35 hover:bg-white/[0.02]"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-sm bg-white/5 text-accent-gold">
                    <selectedGroup.Icon className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-zs-ink">
                      {workspace.name}
                    </span>
                    <span className="mt-1 block text-xs text-zs-muted">
                      {workspace.inherited
                        ? "Access inherited from your organisation"
                        : `Open ${selectedGroup.singular} workspace`}
                    </span>
                  </span>
                  <ArrowUpRightIcon className="size-4 text-zs-muted transition group-hover:text-accent-gold" />
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-sm border border-dashed border-white/10 px-4 py-10 text-center">
              <selectedGroup.Icon className="mx-auto size-6 text-zs-muted" />
              <p className="mt-3 font-semibold text-zs-ink">
                No {selectedGroup.singular}s available
              </p>
              <p className="mt-1 text-sm text-zs-muted">
                When access to a {selectedGroup.singular} is linked to your
                account, it will appear here.
              </p>
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
}
