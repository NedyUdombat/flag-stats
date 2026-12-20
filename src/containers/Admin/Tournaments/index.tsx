import { TrophyIcon } from "lucide-react";
import Link from "next/link";
import { AdminPagination } from "@/containers/Admin/components/admin-pagination";
import { EmptyState } from "@/containers/Admin/components/empty-state";
import type { TournamentListStatus } from "@/features/tournaments/tournament.constants";
import type {
  AdminTournamentsStatsObject,
  ListAdminTournamentsResponse,
} from "@/features/tournaments/tournament.types";
import { toQuery } from "@/utils/to-query";
import { TournamentFilters } from "./components/tournament-filters";
import { TournamentListHeader } from "./components/tournament-list-header";
import { TournamentListPageStats } from "./components/tournament-list-page-stats";
import { TournamentsTable } from "./tournaments-table";

interface TeamsAdminContainerProps {
  q: string | undefined;
  status: TournamentListStatus | undefined;
  canCreate: boolean;
  superAdmin: boolean;
  result: ListAdminTournamentsResponse;
  stats: AdminTournamentsStatsObject | null;
}

export async function TournamentsAdminContainer({
  q,
  status,
  superAdmin,
  canCreate,
  result,
  stats,
}: TeamsAdminContainerProps) {
  const filters = {
    q,
    status: status === "draft" ? undefined : status,
  };

  const hasFilters = Boolean(q) || status !== "draft";

  return (
    <div className="space-y-8">
      <TournamentListHeader superAdmin={superAdmin} canCreate={canCreate} />

      {stats && <TournamentListPageStats stats={stats} />}

      <section aria-label="Team directory" className="space-y-5">
        <TournamentFilters values={{ q, status }} showStatus={true} />

        {result.rows.length === 0 ? (
          <EmptyState
            icon={TrophyIcon}
            title={
              hasFilters
                ? "No tournaments match these filters"
                : "No tournaments yet"
            }
            description={
              hasFilters
                ? "Change or clear the filters to see more tournaments."
                : "Create your first tournament to open registration."
            }
            className="border-zs-line"
            action={
              hasFilters ? (
                <Link
                  href="/admin?tab=tournaments"
                  className="text-sm font-semibold text-zs-lime hover:underline"
                >
                  Clear filters
                </Link>
              ) : undefined
            }
          />
        ) : (
          <div>
            <TournamentsTable tournaments={result.rows} />
            <AdminPagination
              page={result.page}
              pageSize={result.pageSize}
              total={result.total}
              noun="tournaments"
              buildHref={(p) =>
                `/admin/tournaments?${toQuery({ ...filters, page: String(p) })}`
              }
            />
          </div>
        )}
      </section>
    </div>
  );
}
