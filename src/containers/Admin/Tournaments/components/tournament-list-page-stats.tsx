import {
  Ban,
  CheckCircle2,
  CircleDashed,
  CircleFadingCheck,
  type LucideIcon,
  Trash2,
  Trophy,
  UserPlus,
} from "lucide-react";
import type { TournamentListStatus } from "@/features/tournaments/tournament.constants";
import type { AdminTournamentsStatsObject } from "@/features/tournaments/tournament.types";

interface TournamentListPageStatsProps {
  stats: AdminTournamentsStatsObject;
}

const STAT_CONFIG: Record<
  TournamentListStatus,
  {
    label: string;
    icon: LucideIcon;
    iconClass: string;
    attention?: boolean;
  }
> = {
  draft: {
    label: "Draft",
    icon: CircleDashed,
    iconClass: "text-zs-muted bg-white/5",
  },
  registration_open: {
    label: "Registration open",
    icon: UserPlus,
    iconClass: "text-emerald-400 bg-emerald-400/10",
  },
  in_progress: {
    label: "In progress",
    icon: CircleFadingCheck,
    iconClass: "text-blue-400 bg-blue-400/10",
  },
  completed: {
    label: "Completed",
    icon: CheckCircle2,
    iconClass: "text-emerald-400 bg-emerald-400/10",
  },
  cancelled: {
    label: "Cancelled",
    icon: Ban,
    iconClass: "text-red-400 bg-red-400/10",
  },
};

export function TournamentListPageStats({
  stats,
}: TournamentListPageStatsProps) {
  return (
    <section aria-label="Tournament overview statistics">
      <div
        className="
        grid grid-cols-5 divide-x divide-zs-line
        rounded-md
        bg-[#171c27] py-3 sm:hidden
      "
      >
        {stats.map((stat) => {
          const config = STAT_CONFIG[stat.s];
          const hasAttention = config.attention && stat.value > 0;

          return (
            <div
              key={stat.s}
              className="flex min-w-0 flex-col items-center justify-center px-1"
            >
              <span
                className={`text-lg font-semibold leading-none tracking-tight tabular-nums ${
                  hasAttention
                    ? "text-orange-400"
                    : stat.s === "draft"
                      ? "text-amber-400"
                      : "text-zs-ink"
                }`}
              >
                {stat.value.toLocaleString()}
              </span>

              <span
                className="
                mt-1.5 w-full truncate text-center
                text-[9px] font-medium text-zs-muted
              "
              >
                {config.label.replace(" tournaments", "")}
              </span>
            </div>
          );
        })}
      </div>

      {/* Tablet and desktop: Full statistic cards */}
      <div
        className="
        hidden grid-cols-2 gap-3
        sm:grid xl:grid-cols-5
      "
      >
        {stats.map((stat) => {
          const config = STAT_CONFIG[stat.s];
          const Icon = config.icon;
          const hasAttention = config.attention && stat.value > 0;

          const iconClass = hasAttention
            ? config.iconClass
            : config.attention
              ? "text-zs-muted bg-white/5"
              : config.iconClass;

          return (
            <article
              key={stat.s}
              className="
                group relative min-w-0 overflow-hidden
                rounded-md border border-transparent
                bg-[#171c27] p-4
                transition-colors duration-200
                hover:border hover:border-white/15 hover:bg-[#1a202c]
                sm:p-5
              "
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-zs-muted">
                  {config.label}
                </p>

                <div
                  className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${iconClass}`}
                >
                  <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
                </div>
              </div>

              <p className="mt-5 text-3xl font-semibold leading-none tracking-tight text-zs-ink tabular-nums sm:text-4xl">
                {stat.value.toLocaleString()}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
