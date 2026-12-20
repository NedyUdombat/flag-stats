import Link from "next/link";
import { buttonPrimary } from "@/containers/Account/styles";
import { fieldClass, labelClass } from "@/containers/Admin/Teams/styles";
import {
  FULL_TOURNAMENT_LIST_STATUS_LABELS,
  FULL_TOURNAMENT_LIST_STATUSES,
  type FullTournamentListStatus,
  type TournamentStatus,
} from "@/features/tournaments/tournament.constants";

const label = (s: FullTournamentListStatus) =>
  s === "all"
    ? "All"
    : s === "deleted"
      ? "Deleted"
      : FULL_TOURNAMENT_LIST_STATUS_LABELS[s as TournamentStatus];

export function TournamentFilters({
  values,
  showDeleted,
  leagueId,
}: {
  values: { q?: string; status: FullTournamentListStatus };
  showDeleted: boolean;
  leagueId?: string;
}) {
  const statuses = FULL_TOURNAMENT_LIST_STATUSES.filter(
    (s) => showDeleted || s !== "deleted",
  );
  const hasFilters = Boolean(values.q) || values.status !== "all";
  return (
    <form
      method="get"
      className="flex flex-wrap items-end gap-3 border border-zs-line bg-zs-panel p-4"
    >
      {leagueId && <input type="hidden" name="league" value={leagueId} />}
      <div className="min-w-56 flex-1">
        <label htmlFor="tournament-q" className={labelClass}>
          Search
        </label>
        <input
          id="tournament-q"
          name="q"
          defaultValue={values.q}
          placeholder="Tournament name or slug"
          className={fieldClass}
        />
      </div>
      <div>
        <label htmlFor="tournament-status" className={labelClass}>
          Status
        </label>
        <select
          id="tournament-status"
          name="status"
          defaultValue={values.status}
          className={fieldClass}
        >
          {statuses.map((s) => (
            <option key={s} value={s}>
              {label(s)}
            </option>
          ))}
        </select>
      </div>
      <button type="submit" className={buttonPrimary}>
        Apply
      </button>
      {hasFilters && (
        <Link
          href={
            leagueId
              ? `/admin/tournaments?league=${leagueId}`
              : "/admin?tab=tournaments"
          }
          className="pb-2 text-sm font-semibold text-zs-lime hover:underline"
        >
          Clear
        </Link>
      )}
    </form>
  );
}
