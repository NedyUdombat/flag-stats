import { ImageUpload } from "@/components/primitives/image-upload";
import { fieldInput } from "@/containers/Account/styles";
import { Field, FormGrid } from "./shared";
import type { TournamentStepProps } from "./types";

interface Props extends TournamentStepProps {
  mode: "create" | "edit";
  leagues: {
    id: string;
    name: string;
  }[];
}

export function BasicsStep({ initial, errors, mode, leagues, input }: Props) {
  return (
    <div className="grid md:grid-cols-[1.5fr_3.5fr] border rounded-md p-5">
      <div className="p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <ImageUpload name="logoUrl" label="Team logo" shape="square" />

            {errors.logoUrl && (
              <p className="mt-3 text-xs text-zs-coral" role="alert">
                {errors.logoUrl}
              </p>
            )}
          </div>
        </div>
      </div>
      <FormGrid columns={2}>
        {input("name", "Tournament name")}
        {mode === "create" &&
          (leagues.length === 1 ? (
            <>
              <input type="hidden" name="leagueId" value={leagues[0].id} />

              <p className="text-sm text-zs-muted sm:col-span-2">
                League: <span className="text-zs-ink">{leagues[0].name}</span>
              </p>
            </>
          ) : (
            <Field id="t-leagueId" label="League" error={errors.leagueId}>
              <select
                id="t-leagueId"
                name="leagueId"
                defaultValue={initial.leagueId}
                className={fieldInput}
              >
                <option value="">Choose…</option>

                {leagues.map((league) => (
                  <option key={league.id} value={league.id}>
                    {league.name}
                  </option>
                ))}
              </select>
            </Field>
          ))}

        <Field
          id="t-description"
          label="Description (optional)"
          error={errors.description}
          className="sm:col-span-2"
        >
          <textarea
            id="t-description"
            name="description"
            rows={4}
            defaultValue={initial.description}
            className={`${fieldInput} h-auto py-2`}
          />
        </Field>
      </FormGrid>
    </div>
  );
}
