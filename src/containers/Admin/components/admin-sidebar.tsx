"use client";

import {
  HouseIcon,
  MenuIcon,
  PanelLeftClose,
  PanelLeftOpen,
  XIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BrandText } from "@/components/brand-text";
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

  const footer = (isCollapsed: boolean) =>
    !mobileOpen && (
      <div className="space-y-1 border-t border-white/8 px-3 py-2 h-14">
        {isCollapsed ? (
          <button
            type="button"
            onClick={() => onCollapsedChange(false)}
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
            className="cursor-pointer h-full w-full flex items-center gap-2 rounded-sm p-1.5 text-zs-muted transition-colors duration-200 hover:bg-white/5 hover:text-zs-ink"
          >
            <PanelLeftOpen className="size-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onCollapsedChange(true)}
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
            className="cursor-pointer h-full w-full flex items-center gap-2 rounded-sm p-1.5 text-zs-muted text-[13px] transition-colors duration-200 hover:bg-white/5 hover:text-zs-ink"
          >
            <PanelLeftClose className="size-4" />
            <span
              className={cn(
                "overflow-hidden whitespace-nowrap transition-all duration-200",
                collapsed ? "max-w-0 opacity-0" : "max-w-48 opacity-100",
              )}
            >
              Collapse
            </span>
          </button>
        )}
      </div>
    );

  return (
    <>
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 hidden flex-col border-r border-white/8 bg-[#080b10] transition-[width] duration-300 ease-in-out lg:flex",
          collapsed ? "w-15" : "w-64",
        )}
      >
        <div
          className={cn(
            "flex h-16 shrink-0 items-center border-b border-white/8 bg-black/20 px-4 backdrop-blur-2xl",
            collapsed ? "justify-center" : "justify-between px-5",
          )}
        >
          {collapsed ? (
            <Link
              href="/admin"
              aria-label="Flagstats Workspace"
              className="font-display text-xl font-black text-accent-gold"
            >
              <Image
                src={"/flagstats-logo.png"}
                alt=""
                width={28}
                height={28}
                className="size-7 rounded-sm object-cover"
              />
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
              className="cursor-pointer rounded-sm p-1.5 text-zs-muted transition hover:bg-white/5 hover:text-zs-ink"
            >
              <PanelLeftClose className="size-4" />
            </button>
          ) : null}
        </div>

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
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            aria-expanded={mobileOpen}
            className="cursor-pointer rounded-sm p-2 text-zs-ink focus-visible:outline-2 focus-visible:outline-accent-gold"
          >
            <MenuIcon className="size-5" />
          </button>
          <BrandText showProBadge href="/admin" />
        </div>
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
        </div>
      </div>

      {mobileOpen ? (
        <div
          className="fixed inset-0 z-60 lg:hidden"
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
          <aside className="relative flex h-full w-72 max-w-[86vw] flex-col border-r border-white/8 bg-[#080b10] shadow-2xl animate-in slide-in-from-left duration-200">
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/8 px-5">
              <BrandText showProBadge href="/admin" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                className="cursor-pointer rounded-sm p-2 text-zs-muted hover:text-zs-ink"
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
            {footer(false)}
          </aside>
        </div>
      ) : null}
    </>
  );
}
