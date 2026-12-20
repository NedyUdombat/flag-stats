"use client";

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  HouseIcon,
  MenuIcon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BrandText } from "@/components/brand-text";
import { SignOutButton } from "@/components/logout-button";
import { UserMenu } from "@/components/user-menu";
import type { Workspace } from "@/features/workspaces/workspace.types";
import type { CurrentUser } from "@/types/users/types";
import { cn } from "@/utils/cn";
import { AdminSidebarNav } from "./admin-sidebar-nav";

interface AdminSidebarProps {
  workspaces: Workspace[];
  user: CurrentUser;
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
}

export function AdminSidebar({
  workspaces,
  user,
  collapsed,
  onCollapsedChange,
}: AdminSidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (event: KeyboardEvent) =>
      event.key === "Escape" && setMobileOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const footer = (isCollapsed: boolean, onNavigate?: () => void) => (
    <div className="space-y-1 border-t border-zs-line p-2">
      <Link
        href="/admin"
        onClick={onNavigate}
        title={isCollapsed ? "Workspace Home" : undefined}
        className={cn(
          "flex min-h-10 items-center rounded-sm text-sm text-zs-muted transition-colors hover:bg-zs-raised hover:text-zs-ink",
          isCollapsed ? "justify-center" : "gap-3 px-3",
        )}
      >
        <HouseIcon className="size-4 shrink-0" />
        <span
          className={cn(
            "overflow-hidden whitespace-nowrap transition-all duration-200",
            isCollapsed ? "max-w-0 opacity-0" : "max-w-40 opacity-100",
          )}
        >
          Workspace Home
        </span>
      </Link>
      <div
        className={cn(
          "flex min-h-10 items-center",
          isCollapsed ? "justify-center" : "gap-2",
        )}
      >
        <div className="min-w-0 flex-1">
          <SignOutButton compact={isCollapsed} />
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 hidden flex-col border-r border-zs-line bg-[#080b10] transition-[width] duration-300 ease-in-out lg:flex",
          collapsed ? "w-[76px]" : "w-64",
        )}
      >
        <div
          className={cn(
            "flex h-16 shrink-0 items-center border-b border-zs-line bg-black/20 px-4 backdrop-blur-2xl",
            collapsed ? "justify-center" : "justify-between px-5",
          )}
        >
          {collapsed ? (
            <Link
              href="/admin"
              aria-label="Flagstats Workspace"
              className="font-display text-xl font-black text-accent-gold"
            >
              F
            </Link>
          ) : (
            <BrandText showProBadge href="/admin" />
          )}
          {!collapsed ? (
            <button
              type="button"
              onClick={() => onCollapsedChange(true)}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="rounded-sm p-1.5 text-zs-muted transition hover:bg-white/5 hover:text-zs-ink"
            >
              <ChevronLeftIcon className="size-4" />
            </button>
          ) : null}
        </div>
        {collapsed ? (
          <button
            type="button"
            onClick={() => onCollapsedChange(false)}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="mx-auto mt-3 grid size-9 place-items-center rounded-sm text-zs-muted transition hover:bg-white/5 hover:text-zs-ink"
          >
            <ChevronRightIcon className="size-4" />
          </button>
        ) : null}
        <div
          className={cn(
            "min-h-0 flex-1 overflow-y-auto py-5",
            collapsed ? "px-2" : "px-3",
          )}
        >
          <AdminSidebarNav workspaces={workspaces} collapsed={collapsed} />
        </div>
        {footer(collapsed)}
      </aside>

      <div className="sticky top-0 z-30 flex h-16 items-center justify-between bg-[#080b10]/95 px-4 backdrop-blur-2xl lg:hidden">
        <BrandText showProBadge href="/admin" />
        <div className="flex items-center gap-2">
          <Link
            href="/admin"
            aria-label="Workspace Home"
            title="Workspace Home"
            className="grid size-9 place-items-center rounded-sm border border-white/8 text-zs-muted hover:border-accent-gold/35 hover:text-accent-gold"
          >
            <HouseIcon className="size-4" />
          </Link>
          <UserMenu
            avatarUrl={user.avatarUrl}
            fullName={user.fullName}
            email={user.email}
            showAccountLink
            showWorkspaceHome
            userId={user.id}
          />
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            aria-expanded={mobileOpen}
            className="rounded-sm p-2 text-zs-ink focus-visible:outline-2 focus-visible:outline-accent-gold"
          >
            <MenuIcon className="size-5" />
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div
          className="fixed inset-0 z-[60] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Workspace navigation"
        >
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-black/65"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative flex h-full w-72 max-w-[86vw] flex-col border-r border-zs-line bg-[#080b10] shadow-2xl animate-in slide-in-from-left duration-200">
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-zs-line px-5">
              <BrandText showProBadge href="/admin" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                className="rounded-sm p-2 text-zs-muted hover:text-zs-ink"
              >
                <XIcon className="size-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-3 py-5">
              <AdminSidebarNav
                workspaces={workspaces}
                onNavigate={() => setMobileOpen(false)}
              />
            </div>
            {footer(false, () => setMobileOpen(false))}
          </aside>
        </div>
      ) : null}
    </>
  );
}
