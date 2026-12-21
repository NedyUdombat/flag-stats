import { TrophyIcon } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { listAdminTournaments } from "@/features/tournaments/tournament.service";
import { getCurrentUser } from "@/features/users/user.service";
import { requireWorkspace } from "@/features/workspaces/workspace.service";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const metadata = { title: "League tournaments" };

export default async function LeagueTournamentsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const league = await requireWorkspace(user, "league", id);
  const result = await listAdminTournaments({
    leagueId: id,
    status: "all",
    pageSize: 100,
  });

  return (
    <div className="space-y-6">
      <header className="border-b border-zs-line pb-5">
        <p className="font-data text-[10px] uppercase tracking-[0.18em] text-accent-gold">
          League workspace · {league.name}
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold text-zs-ink">
          Tournaments
        </h1>
        <p className="mt-2 text-sm text-zs-muted">
          Tournaments administered by this league.
        </p>
      </header>
      {result.rows.length ? (
        <div className="grid gap-3 md:grid-cols-2">
          {result.rows.map((tournament) => (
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
                  {tournament.status} · {tournament.start_date}
                </span>
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <p className="rounded-sm border border-dashed border-white/10 px-4 py-8 text-sm text-zs-muted">
          No tournaments have been created for this league.
        </p>
      )}
    </div>
  );
}
