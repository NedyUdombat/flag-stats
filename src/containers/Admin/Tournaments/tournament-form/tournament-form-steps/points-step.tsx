import type { TournamentStepProps } from "./types";

export function PointsStep({ input }: TournamentStepProps) {
  return (
    <div className="space-y-5">
      <div>
        <h3 className="font-sans text-base font-semibold text-zs-ink">
          Standings points
        </h3>

        <p className="mt-1 text-sm text-zs-muted">
          Configure the points awarded for each match result.
        </p>
      </div>

      <div className="grid content-start items-start gap-4 sm:grid-cols-3">
        {input("pointsWin", "Win", {
          type: "number",
          lock: true,
        })}

        {input("pointsDraw", "Draw", {
          type: "number",
          lock: true,
        })}

        {input("pointsLoss", "Loss", {
          type: "number",
          lock: true,
        })}
      </div>
    </div>
  );
}
