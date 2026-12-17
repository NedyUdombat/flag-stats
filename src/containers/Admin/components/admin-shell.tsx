import { ExternalLinkIcon } from "lucide-react";
import Link from "next/link";
import { WorkspaceSelector } from "@/components/admin/workspace-selector";
import { dataFont, displayFont } from "@/components/fonts";
import { UserMenu } from "@/components/user-menu";
import type { Workspace } from "@/features/workspaces/workspace.types";
import { roleLabel } from "@/lib/display";
import type { CurrentUser } from "@/types/users/types";
import { cn } from "@/utils/cn";
import { ADMIN_NAV_ITEMS } from "./admin-nav";
import { AdminSidebar } from "./admin-sidebar";
import type { RenderedNavItem } from "./admin-sidebar-nav";

interface AdminShellProps {
  user: CurrentUser;
  children: React.ReactNode;
  workspaces: Workspace[];
}

export function AdminShell({ user, children, workspaces }: AdminShellProps) {
  const items: RenderedNavItem[] = ADMIN_NAV_ITEMS.filter((item) =>
    item.show(user),
  ).map(({ href, label, icon: Icon }) => ({
    href,
    label,
    icon: <Icon aria-hidden />,
  }));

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
      <AdminSidebar items={items} user={user} workspaces={workspaces} />

      <div className="relative min-w-0 flex-1 lg:ml-64">
        <header className="fixed top-0 right-0 z-40 hidden h-16 items-center justify-between bg-black/20 px-6 backdrop-blur-2xl lg:flex lg:left-64 xl:px-8">
          <div className="w-[min(22rem,35vw)]">
            <WorkspaceSelector workspaces={workspaces} userId={user.id} />
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="group inline-flex h-9 items-center gap-2 rounded-lg border border-white/8 bg-white/2.5 px-3.5 font-data text-[11px] font-normal capitalize tracking-[0.12em] text-zs-muted transition-all hover:border-accent-gold/30 hover:bg-accent-gold/6 hover:text-accent-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-gold"
            >
              View public app
              <ExternalLinkIcon
                className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>

            <div className="h-8 w-px bg-white/8" />

            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="max-w-48 truncate font-data text-xs font-bold text-zs-ink">
                  {user.fullName ?? user.email}
                </p>

                <div className="mt-1 flex items-center justify-end gap-1.5">
                  <p className="font-data text-[10px] font-medium uppercase tracking-wider text-zs-muted">
                    {userRole}
                  </p>
                </div>
              </div>

              <UserMenu
                avatarUrl={user.avatarUrl}
                fullName={user.fullName}
                email={user.email}
                showAccountLink={true}
                userId={user.id}
              />
            </div>
          </div>
        </header>

        <main className="relative min-w-0 px-4 pb-6 pt-6 sm:px-6 sm:pb-7 sm:pt-7 lg:h-dvh lg:overflow-y-auto lg:px-8 lg:pb-9 lg:pt-24 xl:px-10 bg-[#0a0d13]">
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
