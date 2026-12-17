import { TrophyIcon } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/features/users/user.service";
import { requireWorkspace } from "@/features/workspaces/workspace.service";
import { createServerClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const metadata = { title: "Organisation leagues" };

export default async function OrganizationLeaguesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const organization = await requireWorkspace(user, "organization", id);
  const supabase = await createServerClient();
  const { data: leagues, error } = await supabase
    .from("leagues")
    .select("id, name, slug, logo_url, verified")
    .eq("organization_id", id)
    .is("deleted_at", null)
    .order("name");
  if (error) throw new Error("Could not load organisation leagues.");

  return (
    <div className="space-y-6">
      <header className="border-b border-zs-line pb-5">
        <p className="font-data text-[10px] uppercase tracking-[0.18em] text-accent-gold">
          Organisation workspace
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold text-zs-ink">
          Leagues
        </h1>
        <p className="mt-2 text-sm text-zs-muted">
          Leagues associated with {organization.name}.
        </p>
      </header>
      {leagues?.length ? (
        <div className="grid gap-3 md:grid-cols-2">
          {leagues.map((league) => (
            <Link
              key={league.id}
              href={`/admin/leagues/${league.id}/overview`}
              className="flex items-center gap-3 rounded-sm border border-white/8 bg-white/[0.02] p-4 transition hover:border-accent-gold/30"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-sm bg-white/5 text-accent-gold">
                <TrophyIcon className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-zs-ink">
                  {league.name}
                </span>
                <span className="text-xs text-zs-muted">
                  {league.verified ? "Verified league" : "League"}
                </span>
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <p className="rounded-sm border border-dashed border-white/10 px-4 py-8 text-sm text-zs-muted">
          No leagues are currently associated with this organisation.
        </p>
      )}
    </div>
  );
}
