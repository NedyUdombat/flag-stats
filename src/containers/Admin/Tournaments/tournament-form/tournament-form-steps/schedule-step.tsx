import type { TournamentStepProps } from "./types";

export function ScheduleStep({ input }: TournamentStepProps) {
  return (
    <div className="space-y-5">
      <div className="grid content-start items-start gap-4 sm:grid-cols-3">
        {input("season", "Season", {
          hint: "For example 2026 or 2026/27.",
        })}

        {input("startDate", "Start date", {
          type: "date",
          lock: true,
        })}

        {input("endDate", "End date", {
          type: "date",
          lock: true,
        })}
      </div>

      <p className="text-xs text-zs-muted">
        A one-day tournament should have the same start and end date.
      </p>
    </div>
  );
}
