import type { TournamentStepProps } from "./types";

export function LimitsStep({ input }: TournamentStepProps) {
  return (
    <div className="space-y-5">
      <div className="grid content-start items-start gap-4 sm:grid-cols-2">
        {input("maxTeams", "Maximum teams", {
          type: "number",
        })}

        {input("rosterLimit", "Roster limit per team", {
          type: "number",
        })}
      </div>

      <p className="text-xs text-zs-muted">
        Leave a field blank if you do not want to enforce that limit.
      </p>
    </div>
  );
}
