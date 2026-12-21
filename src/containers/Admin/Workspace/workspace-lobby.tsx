import { Avatar, AvatarFallback, AvatarImage } from "@radix-ui/react-avatar";
import { ArrowUpRightIcon, PlusIcon } from "lucide-react";
import Link from "next/link";
import type { Workspace } from "@/features/workspaces/workspace.types";
import { initials } from "@/lib/display";
import { canCreateAthleteForOthers } from "@/lib/permissions/athletes";
import { canCreateLeagueShell } from "@/lib/permissions/leagues";
import { canCreateTeamShell } from "@/lib/permissions/teams";
import { canCreateTournament } from "@/lib/permissions/tournaments";
import {
  getAthleteTint,
  getBaseTints,
  getLeagueTint,
  getOrganizationTint,
  getTeamTint,
  getTournamentTint,
} from "@/lib/tints";
import type { CurrentUser } from "@/types/users/types";
import { cn } from "@/utils/cn";
import {
  groups,
  type HomeTab,
  platformTools,
  tabs,
} from "./workspace.constants";

function isHomeTab(value: string | undefined): value is HomeTab {
  return tabs.some((tab) => tab.id === value) || value === "platform";
}

function getWorkspaceDescription(workspace: Workspace) {
  switch (workspace.type) {
    case "team":
    case "league":
    case "organization":
      return workspace.location || "-";

    case "tournament": {
      const meta = workspace.tournamentMeta;

      if (!meta) return "Tournament workspace";

      const details = [
        meta.format,
        meta.gender_category,
        meta.age_group,
      ].filter(Boolean);

      return details.length ? details.join(" · ") : "Tournament workspace";
    }

    case "athlete":
      return (
        workspace.athleteMeta?.primary_position || "Position not specified"
      );

    default:
      return "Workspace";
  }
}

function getWorkspaceStatus(workspace: Workspace) {
  if (workspace.type !== "tournament") return null;

  const status = workspace.tournamentMeta?.status;

  if (!status) return null;

  return status.replaceAll("_", " ");
}

function getFallbackTint(workspace: Workspace) {
  switch (workspace.type) {
    case "team":
      return getTeamTint(workspace.id || workspace.name || "team");

    case "athlete":
      return getAthleteTint(workspace.id || workspace.name || "athlete");

    case "tournament":
      return getTournamentTint(workspace.id || workspace.name || "tournament");

    case "league":
      return getLeagueTint(workspace.id || workspace.name || "league");

    case "organization":
      return getOrganizationTint(
        workspace.id || workspace.name || "organization",
      );

    default:
      return getBaseTints(workspace.id || workspace.name || "default");
  }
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
      <header className="flex items-center gap-2">
        <h1 className="font-sans text-2xl font-bold text-zs-ink">Workspace</h1>
      </header>

      <nav
        aria-label="Workspace categories"
        className="flex gap-2 overflow-x-auto border-b border-white/8 pb-3"
      >
        {tabs.map((item) => {
          const active = tab === item.id;

          return (
            <Link
              key={item.id}
              href={`/admin?tab=${item.id}`}
              aria-current={active ? "page" : undefined}
              className={`shrink-0 rounded-sm px-3.5 py-2 font-sans text-sm transition-colors ${
                active
                  ? "bg-accent-gold text-zs-lime-ink"
                  : "text-zs-muted hover:bg-white/4 hover:text-zs-ink"
              }`}
            >
              {item.label}
            </Link>
          );
        })}

        {platformAdmin ? (
          <Link
            href="/admin?tab=platform"
            aria-current={tab === "platform" ? "page" : undefined}
            className={`shrink-0 rounded-sm px-3.5 py-2 font-sans text-sm transition-colors ${
              tab === "platform"
                ? "bg-accent-gold text-zs-lime-ink"
                : "text-zs-muted hover:bg-white/4 hover:text-zs-ink"
            }`}
          >
            Platform administration
          </Link>
        ) : null}
      </nav>

      {tab === "platform" && platformAdmin ? (
        <section className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {platformTools.map(({ href, label, description, Icon }) => (
              <Link
                key={href}
                href={href}
                className="group flex min-h-24 items-center gap-3 rounded-sm border border-white/8 p-4 transition hover:border-accent-gold/35 hover:bg-white/2"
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
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {rows.map((workspace) => {
              const status = getWorkspaceStatus(workspace);

              const fallbackTint = getFallbackTint(workspace);

              return (
                <Link
                  key={`${workspace.type}:${workspace.id}`}
                  href={workspace.href}
                  className="group flex min-h-24 items-center gap-3 rounded-sm border border-white/8 p-4 transition hover:border-accent-gold/35 hover:bg-white/2"
                >
                  <div>
                    <Avatar className="size-10 shrink-0 overflow-hidden rounded-sm shadow-inner">
                      <AvatarImage
                        src={workspace.imageUrl ?? ""}
                        alt={`${workspace.name ?? "User"}'s avatar`}
                        className="size-10 shrink-0 overflow-hidden rounded-sm bg-black/40 object-cover"
                      />
                      <AvatarFallback
                        className={cn(
                          "grid size-10 place-items-center rounded-sm font-sans text-base tracking-widest font-bold shadow-inner",
                          fallbackTint,
                        )}
                      >
                        {initials(workspace.name)}
                      </AvatarFallback>
                    </Avatar>
                  </div>

                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-zs-ink">
                      {workspace.name}
                    </span>

                    <span className="mt-1 block truncate text-xs capitalize text-zs-muted">
                      {getWorkspaceDescription(workspace)}
                    </span>

                    {status ? (
                      <span className="mt-1 block text-[10px] font-medium capitalize tracking-wide text-accent-gold">
                        {status}
                      </span>
                    ) : workspace.inherited ? (
                      <span className="mt-1 block text-[10px] text-zs-muted">
                        Inherited access
                      </span>
                    ) : null}
                  </span>

                  <ArrowUpRightIcon className="size-4 shrink-0 text-zs-muted transition group-hover:text-accent-gold" />
                </Link>
              );
            })}

            {createHref &&
            (tab === "athletes" ? rows.length === 0 : rows.length > 1) ? (
              <Link
                href={createHref}
                className="group flex min-h-24 items-center gap-3 rounded-sm border border-dashed border-accent-gold/30 p-4 transition hover:border-accent-gold/60 hover:bg-accent-gold/4"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-sm bg-accent-gold/10 text-accent-gold transition group-hover:bg-accent-gold/15">
                  <PlusIcon className="size-5" />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-accent-gold">
                    Create {selectedGroup.singular}
                  </span>
                  <span className="mt-1 block text-xs text-zs-muted">
                    Add a new {selectedGroup.singular} to Flagstats
                  </span>
                </span>

                <ArrowUpRightIcon className="size-4 text-zs-muted transition group-hover:text-accent-gold" />
              </Link>
            ) : null}
          </div>

          {!rows.length && !createHref ? (
            <div className="flex flex-col gap-2 rounded-sm border border-dashed border-white/8 px-4 py-10 text-center">
              <selectedGroup.Icon className="mx-auto size-6 text-zs-muted" />

              <p className="font-semibold text-zs-ink">
                No {selectedGroup.singular}s available
              </p>

              <p className="text-sm text-zs-muted">
                When access to a {selectedGroup.singular} is linked to your
                account, it will appear here.
              </p>
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
