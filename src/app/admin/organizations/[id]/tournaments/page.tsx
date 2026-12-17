import { TrophyIcon } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/features/users/user.service";
import { requireWorkspace } from "@/features/workspaces/workspace.service";
import { createServerClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const metadata = { title: "Organisation tournaments" };

export default async function OrganizationTournamentsPage({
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
  const { data: leagues } = await supabase
    .from("leagues")
    .select("id")
    .eq("organization_id", id)
    .is("deleted_at", null);
  const leagueIds = (leagues ?? []).map((league) => league.id);
  const { data: tournaments, error } = leagueIds.length
    ? await supabase
        .from("tournaments")
        .select("id, name, start_date, status, league:leagues(name)")
        .in("league_id", leagueIds)
        .is("deleted_at", null)
        .order("start_date", { ascending: false })
        .limit(200)
    : { data: [], error: null };
  if (error) throw new Error("Could not load organisation tournaments.");
  const active = (tournaments ?? []).filter((tournament) =>
    ["registration_open", "in_progress"].includes(tournament.status),
  );

  return (
    <div className="space-y-6">
      <header className="border-b border-zs-line pb-5">
        <p className="font-data text-[10px] uppercase tracking-[0.18em] text-accent-gold">
          Organisation workspace
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold text-zs-ink">
          Tournaments
        </h1>
        <p className="mt-2 text-sm text-zs-muted">
          Active tournaments across {organization.name}'s leagues.
        </p>
      </header>
      {active.length ? (
        <div className="grid gap-3 md:grid-cols-2">
          {active.map((tournament) => (
            <Link
              key={tournament.id}
              href={`/admin/tournaments/${tournament.id}`}
              className="flex items-center gap-3 rounded-sm border border-white/8 p-4 transition hover:border-accent-gold/30"
            >
              <TrophyIcon className="size-5 text-accent-gold" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-zs-ink">
                  {tournament.name}
                </span>
                <span className="text-xs text-zs-muted">
                  {Array.isArray(tournament.league)
                    ? tournament.league[0]?.name
                    : tournament.league?.name}{" "}
                  · {tournament.start_date}
                </span>
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <p className="rounded-sm border border-dashed border-white/10 px-4 py-8 text-sm text-zs-muted">
          No active tournaments across this organisation's leagues.
        </p>
      )}
    </div>
  );
}
