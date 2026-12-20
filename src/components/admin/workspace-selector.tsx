"use client";

import {
  CalendarDaysIcon,
  ChevronsUpDownIcon,
  LandmarkIcon,
  ShieldIcon,
  TrophyIcon,
  UserRoundIcon,
  UsersIcon,
} from "lucide-react";
import Image from "next/image";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { activateWorkspace } from "@/features/workspaces/workspace.actions";
import type { Workspace } from "@/features/workspaces/workspace.types";

const iconFor = {
  team: UsersIcon,
  league: TrophyIcon,
  organization: LandmarkIcon,
  athlete: UserRoundIcon,
  tournament: CalendarDaysIcon,
} as const;

const labelFor = {
  team: "Team",
  league: "League",
  organization: "Organisation",
  athlete: "Athlete",
  tournament: "Tournament",
} as const;

export function WorkspaceSelector({
  workspaces,
  userId,
}: {
  workspaces: Workspace[];
  userId?: string;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const active = workspaces.find((workspace) => {
    const base = workspace.href.replace(/\/overview$/, "");
    const onWorkspaceRoute =
      pathname === base || pathname.startsWith(`${base}/`);
    const onTournamentFixtures =
      workspace.type === "tournament" &&
      pathname === "/admin/fixtures" &&
      searchParams.get("tournament") === workspace.id;
    return onWorkspaceRoute || onTournamentFixtures;
  });
  const ActiveIcon = active ? iconFor[active.type] : null;

  useEffect(() => {
    if (!active || !userId) return;
    window.localStorage.setItem(
      `flagstats:last-workspace:${userId}`,
      `${active.type}:${active.id}`,
    );
  }, [active, userId]);

  if (!workspaces.length) return null;

  return (
    <details className="group relative min-w-0">
      <summary className="flex min-h-10 min-w-0 cursor-pointer list-none items-center gap-2.5 rounded-sm border border-white/10 bg-white/2.5 px-3 py-2 text-left transition hover:border-accent-gold/35 hover:bg-accent-gold/4 focus-visible:outline-2 focus-visible:outline-accent-gold [&::-webkit-details-marker]:hidden">
        {active?.imageUrl ? (
          // Entity images are remote URLs already stored by the application.
          // eslint-disable-next-line @next/next/no-img-element
          <Image
            src={active.imageUrl}
            alt=""
            width={28}
            height={28}
            className="size-7 rounded-sm object-cover"
          />
        ) : (
          <span className="grid size-7 shrink-0 place-items-center rounded-sm bg-white/5 text-accent-gold">
            {ActiveIcon ? (
              <ActiveIcon className="size-4" />
            ) : (
              <ChevronsUpDownIcon className="size-4" />
            )}
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-zs-ink">
            {active?.name ?? "Choose a workspace"}
          </span>
          <span className="block text-[10px] uppercase tracking-wider text-zs-muted">
            {active
              ? `${labelFor[active.type]} workspace`
              : "Select your workspace"}
          </span>
        </span>
        <ChevronsUpDownIcon className="size-4 shrink-0 text-zs-muted" />
      </summary>
      <div className="absolute left-0 top-[calc(100%+8px)] z-70 max-h-[min(70vh,520px)] w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-sm border border-white/10 bg-[#10151e] p-2 shadow-2xl">
        {(
          ["team", "league", "organization", "athlete", "tournament"] as const
        ).map((type) => {
          const rows = workspaces.filter(
            (workspace) => workspace.type === type,
          );
          if (!rows.length) return null;
          const Icon = iconFor[type];
          return (
            <section key={type} className="mb-2 last:mb-0">
              <p className="px-2 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-zs-muted">
                {labelFor[type]} workspaces
              </p>
              {rows.map((workspace) => {
                const selected =
                  workspace.id === active?.id &&
                  workspace.type === active?.type;
                return (
                  <form
                    key={`${type}:${workspace.id}`}
                    action={activateWorkspace}
                  >
                    <input type="hidden" name="type" value={workspace.type} />
                    <input type="hidden" name="id" value={workspace.id} />
                    <button
                      type="submit"
                      className={`cursor-pointer flex w-full items-center gap-2.5 rounded-sm px-2 py-2 text-left text-sm transition ${selected ? "bg-accent-gold/10 text-accent-gold" : "text-zs-ink hover:bg-white/5"}`}
                    >
                      {workspace.imageUrl ? (
                        <Image
                          src={workspace.imageUrl}
                          alt=""
                          width={28}
                          height={28}
                          className="size-7 rounded-sm object-cover"
                        />
                      ) : (
                        <span className="grid size-7 place-items-center rounded-sm bg-white/5">
                          <Icon className="size-4" />
                        </span>
                      )}
                      <span className="min-w-0 flex-1 truncate cursor-pointer">
                        {workspace.name}
                      </span>
                      {workspace.inherited ? (
                        <span className="text-[9px] uppercase tracking-wider text-zs-muted">
                          Organisation access
                        </span>
                      ) : null}
                      {selected ? <ShieldIcon className="size-3.5" /> : null}
                    </button>
                  </form>
                );
              })}
            </section>
          );
        })}
      </div>
    </details>
  );
}
