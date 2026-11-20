import { fieldInput } from "@/containers/Account/styles";
import {
  TIEBREAKER_LABEL,
  TIEBREAKERS,
  type Tiebreaker,
} from "@/features/tournaments/structure/structure.constants";
import { Field, FormGrid } from "./shared";
import type { TournamentStepProps } from "./types";

interface Props extends TournamentStepProps {
  locked: boolean;
  tiebreakerOrder: Tiebreaker[];
  onPriorityChange: (index: number, value: Tiebreaker) => void;
}

export function StructureStep({
  initial,
  errors,
  locked,
  tiebreakerOrder,
  onPriorityChange,
}: Props) {
  return (
    <div className="space-y-6">

      <FormGrid columns={2}>
        <Field id="t-template" label="Structure template">
          <select
            id="t-template"
            name={locked ? undefined : "template"}
            defaultValue={initial.template ?? "league"}
            disabled={locked}
            className={fieldInput}
          >
            <option value="league">League (Round Robin)</option>
            <option value="groups_knockout">Groups then knockout</option>
            <option value="knockout">Knockout</option>
          </select>

          {locked && (
            <input
              type="hidden"
              name="template"
              value={initial.template ?? "league"}
            />
          )}
        </Field>

        <Field id="t-visibility" label="Visibility">
          <select
            id="t-visibility"
            name="visibility"
            defaultValue={initial.visibility ?? "private"}
            className={fieldInput}
          >
            <option value="private">Private (Join code required)</option>
            <option value="public">Public</option>
          </select>
        </Field>

        <Field id="t-legs" label="Legs">
          <select
            id="t-legs"
            name="legs"
            defaultValue={initial.legs ?? "1"}
            className={fieldInput}
          >
            <option value="1">Single Leg</option>
            <option value="2">Home & Away (2 Legs)</option>
          </select>
        </Field>

        <Field
          id="t-groups"
          label="Number of groups"
          hint="Only applicable to group-stage formats."
        >
          <input
            id="t-groups"
            name="groups"
            type="number"
            min={1}
            defaultValue={initial.groups ?? 2}
            className={fieldInput}
          />
        </Field>
      </FormGrid>

      <div className="space-y-3 border-t border-zs-line pt-5">
        <div>
          <h4 className="text-sm font-semibold text-zs-ink">
            Tie-breaker priority
          </h4>

          <p className="mt-1 text-xs text-zs-muted">
            Standings points always rank first. Set the order for secondary
            tie-breakers below.
          </p>
        </div>

        <FormGrid columns={2} className="gap-3">
          {tiebreakerOrder.map((tbKey, index) => (
            <div
              key={tbKey}
              className="flex min-w-0 items-center gap-3 rounded-md p-2"
            >
              <span className="w-16 shrink-0 font-data text-[10px] font-bold uppercase text-zs-lime">
                {index + 1}
                <sup>
                  {index === 0
                    ? "st"
                    : index === 1
                      ? "nd"
                      : index === 2
                        ? "rd"
                        : "th"}
                </sup>{" "}
                Priority
              </span>

              <select
                value={tbKey}
                onChange={(event) =>
                  onPriorityChange(index, event.target.value as Tiebreaker)
                }
                className={`${fieldInput} min-w-0 py-1 text-sm`}
              >
                {TIEBREAKERS.map((key) => (
                  <option key={key} value={key}>
                    {TIEBREAKER_LABEL[key]}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </FormGrid>

        {tiebreakerOrder.map((tbKey) => (
          <input key={tbKey} type="hidden" name="tiebreakers" value={tbKey} />
        ))}

        {errors.tiebreakers && (
          <p className="text-xs text-zs-coral">{errors.tiebreakers}</p>
        )}
      </div>
    </div>
  );
}
