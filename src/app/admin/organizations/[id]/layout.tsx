import Image from "next/image";
import { redirect } from "next/navigation";
import { OrganizationDetailTabs } from "@/containers/Admin/SingleOrganization/organization-detail-tabs";
import { getCurrentUser } from "@/features/users/user.service";
import { getOrganizationWorkspaceForUser } from "@/features/workspaces/workspace.service";

export default async function OrganizationWorkspaceLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const organization = await getOrganizationWorkspaceForUser(user, id);

  return (
    <div className="space-y-6">
      <header className="flex min-w-0 items-center gap-4 border-b border-zs-line pb-5">
        {organization.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <Image
            src={organization.imageUrl}
            alt=""
            width={64}
            height={64}
            className="size-16 rounded-sm border border-white/10 object-cover"
          />
        ) : (
          <div className="grid size-16 shrink-0 place-items-center rounded-sm border border-white/10 bg-white/4 font-display text-xl font-bold text-accent-gold">
            {organization.name.slice(0, 2).toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <p className="font-data text-[10px] uppercase tracking-[0.18em] text-accent-gold">
            Organization
          </p>
          <h1 className="mt-1 truncate font-display text-2xl font-bold uppercase text-zs-ink sm:text-3xl">
            {organization.name}
          </h1>
          {organization.location && (
            <p className="mt-1 text-sm text-zs-muted">
              {organization.location}
            </p>
          )}
        </div>
      </header>
      <OrganizationDetailTabs organizationId={id} />
      {children}
    </div>
  );
}
