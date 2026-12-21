"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/utils/cn";

const TABS = [
  { id: "overview", label: "Overview", href: "overview" },
  { id: "leagues", label: "Leagues", href: "leagues" },
  { id: "tournaments", label: "Tournaments", href: "tournaments" },
  { id: "fixtures", label: "Fixtures", href: "fixtures" },
  { id: "results", label: "Results", href: "results" },
  { id: "reviews", label: "Reviews", href: "reviews" },
] as const;

export function OrganizationDetailTabs({
  organizationId,
}: {
  organizationId: string;
}) {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Organization sections"
      className="flex overflow-x-auto border-b border-zs-line scrollbar-none"
    >
      {TABS.map((tab) => {
        const href = `/admin/organizations/${organizationId}/${tab.href}`;
        const active =
          pathname === href ||
          (tab.id === "overview" &&
            pathname === `/admin/organizations/${organizationId}`);
        return (
          <Link
            key={tab.id}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative -mb-px flex shrink-0 items-center border-b-2 px-5 py-4",
              "font-sans text-sm font-medium uppercase tracking-wider transition-colors duration-200",
              "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-gold",
              active
                ? "border-b-accent-gold text-accent-gold"
                : "border-b-transparent text-zs-muted hover:text-accent-gold",
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
