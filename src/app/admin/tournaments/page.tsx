import { z } from "zod";
import { ErrorState } from "@/containers/Admin/components/error-state";
import { TournamentsAdminContainer } from "@/containers/Admin/Tournaments";
import { TournamentListHeader } from "@/containers/Admin/Tournaments/components/tournament-list-header";
import {
  TOURNAMENT_LIST_STATUSES,
  type TournamentListStatus,
} from "@/features/tournaments/tournament.constants";
import { listAdminTournaments } from "@/features/tournaments/tournament.service";
import type {
  AdminTournamentsStatsObject,
  ListAdminTournamentsResponse,
} from "@/features/tournaments/tournament.types";
import { getCurrentUser } from "@/features/users/user.service";
import { canCreateTournament } from "@/lib/permissions";
import { isPlatformAdmin } from "@/lib/permissions/scope";

export const metadata = { title: "Tournaments" };

const PAGE_SIZE = 20;

export default async function AdminTournamentsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    status?: string;
    league?: string;
    page?: string;
  }>;
}) {
  const sp = await searchParams;
  const user = await getCurrentUser();
  if (!user) return null;

  const superAdmin = isPlatformAdmin(user);
  const canCreate = canCreateTournament(user);
  const status: TournamentListStatus | undefined =
    TOURNAMENT_LIST_STATUSES.find((s) => s === sp.status) ?? undefined;
  const q = sp.q?.trim() || undefined;
  const leagueId = z.uuid().safeParse(sp.league).success
    ? sp.league
    : undefined;
  const page = Math.max(1, Number(sp.page) || 1);

  const count = async (s: TournamentListStatus) => {
    const r = await listAdminTournaments({ status: s, leagueId, pageSize: 1 });
    return {
      s,
      value: r.total,
    };
  };

  let result: ListAdminTournamentsResponse;
  let stats: AdminTournamentsStatsObject | null;
  try {
    [result, stats] = await Promise.all([
      listAdminTournaments({ q, status, leagueId, page, pageSize: PAGE_SIZE }),
      Promise.all([
        count("draft"),
        count("in_progress"),
        count("registration_open"),
        count("completed"),
        count("cancelled"),
      ]),
    ]);
  } catch {
    return (
      <div className="space-y-6">
        <TournamentListHeader superAdmin={superAdmin} canCreate={canCreate} />
        <ErrorState description="Couldn't load tournaments. Refresh the page to try again." />
      </div>
    );
  }

  return (
    <TournamentsAdminContainer
      q={q}
      status={status}
      canCreate={canCreate}
      superAdmin={superAdmin}
      result={result}
      stats={stats}
    />
  );
}
