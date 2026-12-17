"use client";

import {
  CalendarDaysIcon,
  LayoutGridIcon,
  SettingsIcon,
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

const DASHBOARD_HREF = "/admin";

function isActive(pathname: string, href: string) {
  const path = href.split("?")[0];
  if (path === DASHBOARD_HREF) return pathname === DASHBOARD_HREF;
  if (/^\/admin\/(teams|leagues)\/[^/]+$/.test(path)) return pathname === path;
  return pathname === path || pathname.startsWith(`${path}/`);
}

export function AdminSidebarNav({
  items,
  onNavigate,
  workspaces,
}: {
  items: RenderedNavItem[];
  onNavigate?: () => void;
  workspaces?: Workspace[];
}) {
  const pathname = usePathname();
  const activeWorkspace = workspaces?.find((workspace) =>
    pathname.startsWith(workspace.href.replace("/overview", "")),
  );
  const workspaceItems: RenderedNavItem[] = activeWorkspace
    ? [
        {
          href: activeWorkspace.href,
          label: "Overview",
          icon: <LayoutGridIcon aria-hidden />,
        },
        ...(activeWorkspace.type === "team"
          ? [
              {
                href: `/admin/teams/${activeWorkspace.id}`,
                label: "Team profile",
                icon: <UsersIcon aria-hidden />,
              },
              {
                href: `/admin/teams/${activeWorkspace.id}/fixtures`,
                label: "Fixtures",
                icon: <CalendarDaysIcon aria-hidden />,
              },
              {
                href: `/admin/teams/${activeWorkspace.id}/results`,
                label: "Results",
                icon: <TrophyIcon aria-hidden />,
              },
              {
                href: `/admin/teams/${activeWorkspace.id}?tab=members`,
                label: "Team members",
                icon: <UserRoundIcon aria-hidden />,
              },
            ]
          : activeWorkspace.type === "league"
            ? [
                {
                  href: `/admin/leagues/${activeWorkspace.id}`,
                  label: "League profile",
                  icon: <TrophyIcon aria-hidden />,
                },
                {
                  href: `/admin/leagues/${activeWorkspace.id}/tournaments`,
                  label: "Tournaments",
                  icon: <TrophyIcon aria-hidden />,
                },
                {
                  href: `/admin/leagues/${activeWorkspace.id}/fixtures`,
                  label: "Fixtures",
                  icon: <CalendarDaysIcon aria-hidden />,
                },
                {
                  href: `/admin/leagues/${activeWorkspace.id}/results`,
                  label: "Results",
                  icon: <TrophyIcon aria-hidden />,
                },
                {
                  href: `/admin/leagues/${activeWorkspace.id}/reviews`,
                  label: "Review queue",
                  icon: <SettingsIcon aria-hidden />,
                },
              ]
            : activeWorkspace.type === "organization"
              ? [
                  {
                    href: `/admin/organizations/${activeWorkspace.id}/leagues`,
                    label: "Leagues",
                    icon: <TrophyIcon aria-hidden />,
                  },
                  {
                    href: `/admin/organizations/${activeWorkspace.id}/tournaments`,
                    label: "Tournaments",
                    icon: <TrophyIcon aria-hidden />,
                  },
                  {
                    href: `/admin/organizations/${activeWorkspace.id}/fixtures`,
                    label: "Fixtures",
                    icon: <CalendarDaysIcon aria-hidden />,
                  },
                  {
                    href: `/admin/organizations/${activeWorkspace.id}/results`,
                    label: "Results",
                    icon: <TrophyIcon aria-hidden />,
                  },
                  {
                    href: `/admin/organizations/${activeWorkspace.id}/reviews`,
                    label: "Review queue",
                    icon: <SettingsIcon aria-hidden />,
                  },
                ]
              : [
                  {
                    href: `/admin/athletes/${activeWorkspace.id}/fixtures`,
                    label: "Fixtures",
                    icon: <CalendarDaysIcon aria-hidden />,
                  },
                  {
                    href: `/admin/athletes/${activeWorkspace.id}/results`,
                    label: "Results",
                    icon: <TrophyIcon aria-hidden />,
                  },
                  {
                    href:
                      activeWorkspace.publicHref ??
                      `/admin/athletes/${activeWorkspace.id}/overview`,
                    label: "Public athlete profile",
                    icon: <UserRoundIcon aria-hidden />,
                  },
                  {
                    href: "/account",
                    label: "Account & privacy",
                    icon: <SettingsIcon aria-hidden />,
                  },
                ]),
      ]
    : items;
  const renderedItems = activeWorkspace ? workspaceItems : items;

  return (
    <nav aria-label="Admin">
      <ul className="flex flex-col gap-2">
        {renderedItems.map(({ href, label, icon }) => {
          const active = isActive(pathname, href);
          return (
            <li key={href} className="cursor-pointer">
              <Link
                href={href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex cursor-pointer items-center gap-3 px-4 py-2.5 font-sans text-[15px] font-normal tracking-wider ",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-gold",
                  "[&_svg]:size-4 [&_svg]:shrink-0 rounded-sm",
                  active
                    ? "bg-accent-gold text-zs-lime-ink"
                    : "text-zs-muted hover:bg-zs-raised hover:text-zs-ink",
                )}
              >
                {icon}
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
