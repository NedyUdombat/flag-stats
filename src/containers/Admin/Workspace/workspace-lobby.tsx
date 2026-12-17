"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LandmarkIcon, TrophyIcon, UserRoundIcon, UsersIcon } from "lucide-react";
import type { Workspace, WorkspaceType } from "@/features/workspaces/workspace.types";
import { readLastWorkspace } from "@/lib/workspaces/storage";

const groups: { type: WorkspaceType; title: string; Icon: typeof UsersIcon }[] = [
  { type: "organization", title: "Organisations", Icon: LandmarkIcon },
  { type: "league", title: "Leagues", Icon: TrophyIcon },
  { type: "team", title: "Teams", Icon: UsersIcon },
  { type: "athlete", title: "Athlete profiles", Icon: UserRoundIcon },
];

export function WorkspaceLobby({
  workspaces,
  userId,
}: {
  workspaces: Workspace[];
  userId: string;
}) {
  const router = useRouter();

  useEffect(() => {
    const saved = readLastWorkspace(userId);
    if (!saved) return;
    const [type, ...parts] = saved.split(":");
    const id = parts.join(":");
    const match = workspaces.find((workspace) => workspace.type === type && workspace.id === id);
    if (match) router.replace(match.href);
  }, [router, userId, workspaces]);

  return (
    <div className="space-y-7">
      <header className="border-b border-zs-line pb-5">
        <p className="font-data text-[10px] uppercase tracking-[0.18em] text-accent-gold">
          Flagstats workspace lobby
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold text-zs-ink">
          Your workspaces
        </h1>
        <p className="mt-2 text-sm text-zs-muted">
          Choose an organisation, league, team or athlete profile to continue.
        </p>
      </header>
      {groups.map(({ type, title, Icon }) => {
        const rows = workspaces.filter((workspace) => workspace.type === type);
        if (!rows.length) return null;
        return (
          <section key={type} className="space-y-3">
            <div className="flex items-center justify-between border-b border-zs-line pb-2">
              <h2 className="font-display text-lg font-bold text-zs-ink">{title}</h2>
              <span className="font-data text-xs text-zs-muted">{rows.length}</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {rows.map((workspace) => (
                <Link
                  key={`${type}:${workspace.id}`}
                  href={workspace.href}
                  className="flex min-h-24 items-center gap-3 rounded-sm border border-white/8 p-4 transition hover:border-accent-gold/35 hover:bg-white/[0.02]"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-sm bg-white/5 text-accent-gold">
                    <Icon className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-zs-ink">{workspace.name}</span>
                    <span className="mt-1 block text-xs text-zs-muted">
                      {workspace.inherited ? "Inherited organisation access" : `Open ${type} workspace`}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
      {!workspaces.length ? (
        <p className="rounded-sm border border-dashed border-white/10 px-4 py-10 text-sm text-zs-muted">
          No workspaces are currently assigned to this account.
        </p>
      ) : null}
    </div>
  );
}
