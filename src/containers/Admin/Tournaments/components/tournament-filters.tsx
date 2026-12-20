"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { buttonSecondary } from "@/containers/Account/styles";
import { fieldClass, labelClass } from "@/containers/Admin/Teams/styles";
import {
  TOURNAMENT_LIST_STATUS_LABELS,
  TOURNAMENT_LIST_STATUSES,
  type TournamentListStatus,
} from "@/features/tournaments/tournament.constants";
import { cn } from "@/utils/cn";

interface TournamentFiltersProps {
  values: {
    q?: string;
    status: TournamentListStatus | undefined;
  };
  showStatus: boolean;
}

export function TournamentFilters({
  values,
  showStatus,
}: TournamentFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(values.q ?? "");
  const [selectedStatus, setSelectedStatus] = useState<
    TournamentListStatus | undefined
  >(values.status);

  const hasFilters = Boolean(query.trim()) || selectedStatus !== "draft";

  // Keep local state in sync with browser navigation.
  useEffect(() => {
    setQuery(values.q ?? "");
    setSelectedStatus(values.status);
  }, [values.q, values.status]);

  // Debounced search.
  useEffect(() => {
    const timeout = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      const nextQuery = query.trim();

      if (nextQuery) {
        params.set("q", nextQuery);
      } else {
        params.delete("q");
      }

      // Reset pagination when searching.
      params.delete("page");

      const currentQuery = searchParams.get("q") ?? "";

      if (currentQuery === nextQuery) return;

      const search = params.toString();

      router.replace(search ? `${pathname}?${search}` : pathname, {
        scroll: false,
      });
    }, 400);

    return () => clearTimeout(timeout);
  }, [query, pathname, router, searchParams]);

  // Apply status immediately.
  function handleStatusChange(status: TournamentListStatus) {
    setSelectedStatus(status);

    const params = new URLSearchParams(searchParams.toString());
    const nextQuery = query.trim();

    if (nextQuery) {
      params.set("q", nextQuery);
    } else {
      params.delete("q");
    }

    if (!status) {
      params.delete("status");
    } else {
      params.set("status", status);
    }

    // Reset pagination when changing status.
    params.delete("page");

    const search = params.toString();

    router.replace(search ? `${pathname}?${search}` : pathname, {
      scroll: false,
    });
  }

  return (
    <div
      className="
        flex flex-col gap-4 rounded-md
        bg-transparent py-4
        sm:flex-row sm:items-end
      "
    >
      {/* Search */}
      <div className="min-w-0 flex-1">
        <label htmlFor="tournament-q" className={labelClass}>
          Search tournaments
        </label>

        <input
          id="tournament-q"
          name="q"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by tournament name, code or slug..."
          className={cn(fieldClass, "rounded-sm")}
          autoComplete="off"
        />
      </div>

      {/* Status */}
      {showStatus && (
        <div className="w-full sm:w-52">
          <label htmlFor="tournament-status" className={labelClass}>
            Tournament status
          </label>

          <select
            id="tournament-status"
            name="status"
            value={selectedStatus}
            onChange={(e) =>
              handleStatusChange(e.target.value as TournamentListStatus)
            }
            className={cn(fieldClass, "rounded-sm")}
          >
            {TOURNAMENT_LIST_STATUSES.map((s) => (
              <option key={s} value={s}>
                {TOURNAMENT_LIST_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Clear filters */}
      {hasFilters && (
        <div className="flex items-center">
          <Link
            href="/admin?tab=tournaments"
            className={cn(
              buttonSecondary,
              "min-h-10! max-h-10! whitespace-nowrap rounded-sm font-sans text-sm font-medium text-zs-muted transition-colors hover:text-zs-ink",
            )}
          >
            Clear filters
          </Link>
        </div>
      )}
    </div>
  );
}
