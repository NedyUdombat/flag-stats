import type { TournamentOptions } from "@/features/tournaments/tournament.types";
import type { TournamentStepProps } from "./types";

interface Props extends TournamentStepProps {
  options: TournamentOptions;
}

export function CategoryStep({ select, options }: Props) {
  return (
    <div className="space-y-5">
      <div className="grid content-start items-start gap-4 sm:grid-cols-3">
        {select("format", "Format", options.formats)}
        {select("genderCategory", "Gender category", options.genderCategories)}
        {select("ageGroup", "Age group", options.ageGroups)}
      </div>

      <p className="text-xs text-zs-muted">
        Age is measured on the tournament start date.
      </p>
    </div>
  );
}
