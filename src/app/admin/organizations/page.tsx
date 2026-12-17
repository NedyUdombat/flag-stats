import Link from "next/link";
import { LandmarkIcon } from "lucide-react";
import { getCurrentUser } from "@/features/users/user.service";
import { listUserWorkspaces } from "@/features/workspaces/workspace.service";

export const metadata = { title: "Organisations" };

export default async function AdminOrganizationsPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const workspaces = (await listUserWorkspaces(user)).filter(
    (workspace) => workspace.type === "organization",
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-zs-line pb-5">
        <div>
          <p className="font-data text-[10px] uppercase tracking-[0.18em] text-accent-gold">
            Workspace lobby
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold text-zs-ink">
            Organisations
          </h1>
          <p className="mt-2 text-sm text-zs-muted">
            All organisations you can access.
          </p>
        </div>
      </header>
      {workspaces.length ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {workspaces.map((workspace) => (
            <Link
              key={workspace.id}
              href={workspace.href}
              className="flex min-h-28 items-center gap-3 rounded-sm border border-white/8 p-4 transition hover:border-accent-gold/35"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-sm bg-white/5 text-accent-gold">
                <LandmarkIcon className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-zs-ink">
                  {workspace.name}
                </span>
                <span className="mt-1 block text-xs text-zs-muted">
                  Open organisation workspace
                </span>
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <p className="rounded-sm border border-dashed border-white/10 px-4 py-10 text-sm text-zs-muted">
          You do not currently have access to an organisation workspace.
        </p>
      )}
    </div>
  );
}
