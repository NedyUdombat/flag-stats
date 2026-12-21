"use client";

import { ExternalLinkIcon, HouseIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { WorkspaceSelector } from "@/components/admin/workspace-selector";
import { dataFont, displayFont } from "@/components/fonts";
import { UserMenu } from "@/components/user-menu";
import type { Workspace } from "@/features/workspaces/workspace.types";
import { roleLabel } from "@/lib/display";
import type { CurrentUser } from "@/types/users/types";
import { cn } from "@/utils/cn";
import { AdminSidebar } from "./admin-sidebar";

export function AdminShell({
  user,
  children,
  workspaces,
}: {
  user: CurrentUser;
  children: React.ReactNode;
  workspaces: Workspace[];
}) {
  const [collapsed, setCollapsed] = useState(false);
  const userRole = user.platformRole
    ? roleLabel(user.platformRole)
    : "Platform member";

  return (
    <div
      className={cn(
        displayFont.variable,
        dataFont.variable,
        "min-h-dvh bg-[#0a0d13] text-zs-ink lg:flex",
      )}
    >
      <AdminSidebar
        workspaces={workspaces}
        user={user}
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
      />
      <div
        className={cn(
          "relative min-w-0 flex-1 transition-[margin] duration-300 ease-in-out",
          collapsed ? "lg:ml-15" : "lg:ml-64",
        )}
      >
        <header
          className={cn(
            "fixed top-0 right-0 z-40 hidden h-16 items-center justify-between border-b border-white/8 bg-black/20 px-6 backdrop-blur-2xl lg:flex xl:px-8",
            collapsed ? "left-15" : "left-64",
          )}
        >
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/admin"
              aria-label="Workspace Home"
              title="Workspace Home"
              className="grid size-9 shrink-0 place-items-center rounded-sm border border-white/8 text-zs-muted transition hover:border-accent-gold/35 hover:bg-accent-gold/6 hover:text-accent-gold"
            >
              <HouseIcon className="size-4" />
            </Link>
            <div className="w-[min(22rem,35vw)]">
              <WorkspaceSelector workspaces={workspaces} userId={user.id} />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="group inline-flex h-9 max-h-9 items-center gap-2 rounded-sm border border-white/8 bg-white/2.5 px-3.5 font-sans text-[11px] font-normal capitalize tracking-[0.12em] text-zs-muted transition-all hover:border-accent-gold/30 hover:bg-accent-gold/6 hover:text-accent-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-gold"
            >
              <p className="group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                View public app{" "}
              </p>
              <ExternalLinkIcon
                className="size-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="max-w-48 truncate font-sans text-xs font-bold text-zs-ink">
                  {user.fullName ?? user.email}
                </p>
                <p className="mt-1 font-sans text-[10px] font-medium uppercase tracking-wider text-zs-muted">
                  {userRole}
                </p>
              </div>
              <UserMenu
                avatarUrl={user.avatarUrl}
                fullName={user.fullName}
                email={user.email}
                showAccountLink
                userId={user.id}
                showWorkspaceHome
              />
            </div>
          </div>
        </header>
        <main className="relative min-w-0 bg-[#0a0d13] px-4 pb-6 pt-6 sm:px-6 sm:pb-7 sm:pt-7 lg:h-dvh lg:overflow-y-auto lg:px-8 lg:pb-9 lg:pt-24 xl:px-10">
          <div className="mx-auto w-full max-w-[1600px] space-y-5">
            <div className="lg:hidden">
              <WorkspaceSelector workspaces={workspaces} userId={user.id} />
            </div>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
