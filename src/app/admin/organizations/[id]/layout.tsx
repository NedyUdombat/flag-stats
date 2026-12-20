import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/features/users/user.service";
import { requireWorkspace } from "@/features/workspaces/workspace.service";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function OrganizationWorkspaceLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const workspace = await requireWorkspace(user, "organization", id);
  return (
    <div className="space-y-6">
      <header className="flex min-w-0 items-center gap-3 border-b border-zs-line pb-5">
        {workspace.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={workspace.imageUrl}
            alt=""
            className="size-12 rounded-sm border border-white/10 object-cover"
          />
        ) : (
          <div className="grid size-12 place-items-center rounded-sm bg-white/[0.04] font-bold text-accent-gold">
            {workspace.name.slice(0, 2).toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <p className="font-data text-[9px] uppercase tracking-[0.18em] text-zs-muted">
            Organisation workspace
          </p>
          <p className="truncate text-lg font-bold uppercase text-zs-ink">
            {workspace.name}
          </p>
        </div>
      </header>
      {children}
    </div>
  );
}
