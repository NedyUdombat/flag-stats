import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/features/users/user.service";
import { requireWorkspace } from "@/features/workspaces/workspace.service";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const metadata = { title: "Organisation profile" };

export default async function OrganizationProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const workspace = await requireWorkspace(user, "organization", id);
  return (
    <section className="space-y-6">
      <header className="flex items-center gap-5 border-b border-zs-line pb-6">
        {workspace.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={workspace.imageUrl}
            alt=""
            className="size-24 rounded-md border border-white/10 object-cover"
          />
        ) : (
          <div className="grid size-24 place-items-center rounded-md border border-white/10 bg-white/[0.04] text-2xl font-bold text-accent-gold">
            {workspace.name.slice(0, 2).toUpperCase()}
          </div>
        )}
        <div>
          <p className="font-data text-[10px] uppercase tracking-[0.18em] text-accent-gold">
            Organisation profile
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold uppercase text-zs-ink">
            {workspace.name}
          </h1>
          <p className="mt-2 text-sm text-zs-muted">
            Organisation workspace profile.
          </p>
        </div>
      </header>
    </section>
  );
}
