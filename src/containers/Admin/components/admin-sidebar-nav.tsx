"use client";

import {
  BadgeCheckIcon,
  CalendarDaysIcon,
  ClipboardListIcon,
  FileTextIcon,
  FlagIcon,
  LayoutDashboardIcon,
  MedalIcon,
  SettingsIcon,
  ShieldCheckIcon,
  TrophyIcon,
  UserRoundIcon,
  UsersIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Workspace } from "@/features/workspaces/workspace.types";
import { cn } from "@/utils/cn";

export interface RenderedNavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

function basePath(workspace: Workspace) {
  return workspace.href.replace(/\/overview$/, "");
}

function routeFor(workspace: Workspace, section: string) {
  const base = basePath(workspace);
  return section === "profile" ? base : `${base}/${section}`;
}

const navigationByType = {
  team: [
    { id: "overview", label: "Overview", Icon: LayoutDashboardIcon },
    { id: "tournaments", label: "Tournaments", Icon: TrophyIcon },
    { id: "rosters", label: "Rosters", Icon: ClipboardListIcon },
    { id: "members", label: "Members", Icon: UsersIcon },
    { id: "admins", label: "Admins", Icon: ShieldCheckIcon },
    { id: "profile", label: "Profile", Icon: UserRoundIcon },
    { id: "settings", label: "Settings", Icon: SettingsIcon },
  ],
  league: [
    { id: "overview", label: "Overview", Icon: LayoutDashboardIcon },
    { id: "tournaments", label: "Tournaments", Icon: TrophyIcon },
    { id: "profile", label: "Profile", Icon: UserRoundIcon },
    { id: "admins", label: "Admins", Icon: ShieldCheckIcon },
    { id: "settings", label: "Settings", Icon: SettingsIcon },
  ],
  organization: [
    { id: "overview", label: "Overview", Icon: LayoutDashboardIcon },
    { id: "leagues", label: "Leagues", Icon: TrophyIcon },
    { id: "tournaments", label: "Tournaments", Icon: MedalIcon },
    { id: "fixtures", label: "Fixtures & results", Icon: CalendarDaysIcon },
    // { id: "results", label: "Results", Icon: ActivityIcon },
    { id: "reviews", label: "Review queue", Icon: BadgeCheckIcon },
    { id: "profile", label: "Profile", Icon: UserRoundIcon },
  ],
  tournament: [
    { id: "overview", label: "Overview", Icon: LayoutDashboardIcon },
    { id: "registrations", label: "Registrations", Icon: UsersIcon },
    { id: "structure", label: "Structure", Icon: FlagIcon },
    { id: "fixtures", label: "Fixtures & results", Icon: CalendarDaysIcon },
    // { id: "results", label: "Results", Icon: ActivityIcon },
    { id: "standings", label: "Standings", Icon: TrophyIcon },
    { id: "rosters", label: "Rosters", Icon: ClipboardListIcon },
    { id: "profile", label: "Profile", Icon: UserRoundIcon },
    { id: "settings", label: "Settings", Icon: SettingsIcon },
  ],
  athlete: [
    { id: "overview", label: "Overview", Icon: LayoutDashboardIcon },
    { id: "profile", label: "Profile", Icon: UserRoundIcon },
    { id: "teams", label: "Teams", Icon: UsersIcon },
    { id: "tournaments", label: "Tournaments", Icon: TrophyIcon },
    { id: "fixtures", label: "Fixtures & results", Icon: CalendarDaysIcon },
    // { id: "results", label: "Results", Icon: ActivityIcon },
    { id: "invitations", label: "Invitations", Icon: FileTextIcon },
    { id: "settings", label: "Settings", Icon: SettingsIcon },
  ],
} as const;

export function AdminSidebarNav({
  workspaces = [],
  onNavigate,
  collapsed = false,
}: {
  workspaces?: Workspace[];
  onNavigate?: () => void;
  collapsed?: boolean;
}) {
  const pathname = usePathname();
  const activeWorkspace = workspaces.find((workspace) => {
    const base = basePath(workspace);
    return pathname === base || pathname.startsWith(`${base}/`);
  });

  if (!activeWorkspace) return null;

  const items = navigationByType[activeWorkspace.type];
  return (
    <nav aria-label={`${activeWorkspace.type} workspace`}>
      <div className={cn("mb-4 px-3", collapsed && "px-0 text-center")}>
        {!collapsed ? (
          <>
            <p className="font-data text-[9px] uppercase tracking-[0.18em] text-zs-muted">
              {activeWorkspace.type} workspace
            </p>
            <p
              className="mt-1 truncate text-sm font-semibold text-zs-ink"
              title={activeWorkspace.name}
            >
              {activeWorkspace.name}
            </p>
          </>
        ) : (
          <span
            className="mx-auto grid size-9 place-items-center rounded-sm bg-white/5 text-accent-gold"
            title={activeWorkspace.name}
          >
            {activeWorkspace.type === "team" ? (
              <UsersIcon className="size-4" />
            ) : activeWorkspace.type === "league" ? (
              <TrophyIcon className="size-4" />
            ) : activeWorkspace.type === "organization" ? (
              <FlagIcon className="size-4" />
            ) : activeWorkspace.type === "tournament" ? (
              <MedalIcon className="size-4" />
            ) : (
              <UserRoundIcon className="size-4" />
            )}
          </span>
        )}
      </div>
      <ul className="flex flex-col gap-1">
        {items.map(({ id, label, Icon }) => {
          const href = routeFor(activeWorkspace, id);
          const active =
            id === "profile"
              ? pathname === basePath(activeWorkspace)
              : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={id} className="">
              <Link
                href={href}
                onClick={onNavigate}
                aria-label={collapsed ? label : undefined}
                aria-current={active ? "page" : undefined}
                title={collapsed ? label : undefined}
                className={cn(
                  "cursor-pointer group flex min-h-9 items-center rounded-sm py-1 font-sans text-[13px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-gold",
                  collapsed ? "justify-center px-0" : "gap-3 px-3",
                  "[&_svg]:size-4 [&_svg]:shrink-0",
                  active
                    ? "bg-accent-gold text-zs-lime-ink"
                    : "text-zs-muted hover:bg-zs-raised hover:text-zs-ink",
                )}
              >
                <Icon aria-hidden />
                <span
                  className={cn(
                    "overflow-hidden whitespace-nowrap transition-all duration-200",
                    collapsed ? "max-w-0 opacity-0" : "max-w-48 opacity-100",
                  )}
                >
                  {label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
