"use client";

import {
  CalendarDays,
  ChevronsUpDownIcon,
  DiagramFlowHorizontal,
  LoaderCircle,
  MousePointerClick,
  RugbyBall,
  ShieldIcon,
  TrophyIcon,
  UserRoundIcon,
} from "lucide-react";
import Image from "next/image";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { activateWorkspace } from "@/features/workspaces/workspace.actions";
import type { Workspace } from "@/features/workspaces/workspace.types";

const iconFor = {
  team: RugbyBall,
  league: CalendarDays,
  organization: DiagramFlowHorizontal,
  athlete: UserRoundIcon,
  tournament: TrophyIcon,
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
  const selectorRef = useRef<HTMLDetailsElement>(null);
  const [pendingWorkspace, setPendingWorkspace] = useState<Workspace | null>(
    null,
  );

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

  // Clear the loading state once navigation reaches the selected workspace.
  useEffect(() => {
    if (
      pendingWorkspace &&
      active?.id === pendingWorkspace.id &&
      active?.type === pendingWorkspace.type
    ) {
      setPendingWorkspace(null);
    }
  }, [active, pendingWorkspace]);

  // Remember the last active workspace.
  useEffect(() => {
    if (!active || !userId) return;

    window.localStorage.setItem(
      `flagstats:last-workspace:${userId}`,
      `${active.type}:${active.id}`,
    );
  }, [active, userId]);

  // Close the selector when clicking outside or pressing Escape.
  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        selectorRef.current &&
        !selectorRef.current.contains(event.target as Node)
      ) {
        selectorRef.current.open = false;
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && selectorRef.current?.open) {
        selectorRef.current.open = false;
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  if (!workspaces.length) return null;

  // Show the selected workspace immediately while navigation is loading.
  const displayedWorkspace = pendingWorkspace ?? active;
  const DisplayedIcon = displayedWorkspace
    ? iconFor[displayedWorkspace.type]
    : null;

  return (
    <details ref={selectorRef} className="group relative min-w-0">
      <summary
        aria-busy={!!pendingWorkspace}
        className="flex min-h-8 max-h-9 min-w-0 cursor-pointer list-none items-center gap-2.5 rounded-sm border border-white/10 bg-white/2.5 px-3 py-2 text-left transition hover:border-accent-gold/35 hover:bg-accent-gold/4 focus-visible:outline-2 focus-visible:outline-accent-gold [&::-webkit-details-marker]:hidden"
      >
        {displayedWorkspace?.imageUrl ? (
          <Image
            src={displayedWorkspace.imageUrl}
            alt=""
            width={28}
            height={28}
            className="size-7 rounded-sm object-cover"
          />
        ) : (
          <span className="grid size-6 shrink-0 place-items-center rounded-sm bg-white/5 text-accent-gold">
            {DisplayedIcon ? (
              <DisplayedIcon className="size-3" />
            ) : (
              <MousePointerClick className="size-3" />
            )}
          </span>
        )}

        <span className="flex min-w-0 flex-1 items-center gap-2">
          <span className="block truncate text-sm font-semibold text-zs-ink">
            {displayedWorkspace?.name ?? "Select a workspace"}
          </span>

          {pendingWorkspace ? (
            <LoaderCircle
              aria-label="Loading workspace"
              className="size-3.5 shrink-0 animate-spin text-accent-gold"
            />
          ) : null}
        </span>

        <ChevronsUpDownIcon className="size-3 shrink-0 text-zs-muted" />
      </summary>

      <div className="absolute left-0 top-[calc(100%+8px)] z-70 max-h-[min(70vh,520px)] w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-sm border border-white/10 bg-[#10151e] p-2 shadow-2xl">
        {(
          ["athlete", "team", "league", "tournament", "organization"] as const
        ).map((type) => {
          const rows = workspaces.filter(
            (workspace) => workspace.type === type,
          );

          if (!rows.length) return null;

          const Icon = iconFor[type];

          return (
            <section key={type} className="mb-2 last:mb-0">
              <p className="px-2 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-zs-muted">
                {labelFor[type]} {type === "athlete" ? "Profile" : "workspaces"}
              </p>

              {rows.map((workspace) => {
                const selected =
                  workspace.id === active?.id &&
                  workspace.type === active?.type;

                return (
                  <form
                    key={`${type}:${workspace.id}`}
                    action={activateWorkspace}
                    onSubmit={() => {
                      setPendingWorkspace(workspace);

                      if (selectorRef.current) {
                        selectorRef.current.open = false;
                      }
                    }}
                  >
                    <input type="hidden" name="type" value={workspace.type} />

                    <input type="hidden" name="id" value={workspace.id} />

                    <button
                      type="submit"
                      className={`flex w-full cursor-pointer items-center gap-2.5 rounded-sm px-2 py-2 text-left text-sm transition ${
                        selected
                          ? "bg-accent-gold/10 text-accent-gold"
                          : "text-zs-ink hover:bg-white/5"
                      }`}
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

                      <span className="min-w-0 flex-1 truncate">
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
