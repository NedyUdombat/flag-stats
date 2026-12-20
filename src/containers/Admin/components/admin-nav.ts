/**
 * Entity workspace navigation is now resolved from the active workspace in
 * admin-sidebar-nav.tsx. This module intentionally contains no global entity
 * listing links; those listings live under /admin?tab=... in Workspace Home.
 */
export interface AdminNavItem {
  href: string;
  label: string;
  icon: import("lucide-react").LucideIcon;
  show: (user: import("@/types/users/types").CurrentUser) => boolean;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [];
