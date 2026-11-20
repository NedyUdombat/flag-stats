"use client";

import { CheckCheck, PlusIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { Panel } from "@/containers/Account/shared/panel";
import {
  buttonPrimary,
  buttonSecondary,
  fieldInput,
} from "@/containers/Account/styles";
import { labelClass } from "@/containers/Admin/Teams/styles";
import {
  TIEBREAKER_LABEL,
  TIEBREAKERS,
  type Tiebreaker,
} from "@/features/tournaments/structure/structure.constants";
import type {
  LeagueOption,
  RefOption,
  TournamentActionState,
  TournamentOptions,
} from "@/features/tournaments/tournament.types";
import { cn } from "@/utils/cn";
import type {
  FieldProps,
  FormGridProps,
  TournamentFormInitial,
  TournamentFormProps,
} from "./types";
import { useTournamentForm } from "./use-tournament-form";

/**
 * Shared field wrapper.
 * Keeps labels, errors and hints consistent throughout the form.
 */
function Field({ id, label, error, hint, className, children }: FieldProps) {
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>

      {children}

      {error ? (
        <p className="mt-1 text-xs text-zs-coral">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-zs-muted">{hint}</p>
      ) : null}
    </div>
  );
}

/**
 * Shared responsive grid for form sections.
 */
function FormGrid({ children, columns = 2, className }: FormGridProps) {
  const columnClass = {
    1: "sm:grid-cols-1",
    2: "sm:grid-cols-2",
    3: "sm:grid-cols-3",
  }[columns];

  return (
    <div
      className={cn(
        "grid content-start items-start gap-4",
        columnClass,
        className,
      )}
    >
      {children}
    </div>
  );
}

export function TournamentForm({
  mode,
  action,
  options,
  leagues = [],
  initial,
  locked = false,
  cancelHref,
}: TournamentFormProps) {
  const {
    state,
    pending,
    onSubmit,
    handleFormChange,
    handlePriorityChange,
    tiebreakerOrder,
    currentInitial,
  } = useTournamentForm({ action, initial, mode });

  const err = state.fieldErrors ?? {};

  /**
   * Shared input renderer.
   *
   * A disabled control isn't submitted, so locked fields
   * also send a hidden copy of their original value.
   */
  const input = (
    name: keyof TournamentFormInitial,
    label: string,
    options: {
      type?: string;
      hint?: string;
      lock?: boolean;
      className?: string;
    } = {},
  ) => {
    const isLocked = Boolean(options.lock && locked);

    return (
      <Field
        id={`t-${name}`}
        label={label}
        error={err[name]}
        hint={options.hint}
        className={options.className}
      >
        <input
          id={`t-${name}`}
          name={isLocked ? undefined : name}
          type={options.type ?? "text"}
          defaultValue={currentInitial[name]}
          disabled={isLocked}
          autoComplete="off"
          aria-invalid={err[name] ? true : undefined}
          className={fieldInput}
        />

        {isLocked && (
          <input type="hidden" name={name} value={currentInitial[name]} />
        )}
      </Field>
    );
  };

  /**
   * Shared reference-data select renderer.
   */
  const select = (
    name: "format" | "genderCategory" | "ageGroup",
    label: string,
    opts: RefOption[],
  ) => {
    const value = currentInitial[name];

    return (
      <Field id={`t-${name}`} label={label} error={err[name]}>
        <select
          id={`t-${name}`}
          name={locked ? undefined : name}
          defaultValue={value}
          disabled={locked}
          className={fieldInput}
        >
          <option value="">Choose…</option>

          {opts
            .filter((option) => option.active || option.key === value)
            .map((option) => (
              <option key={option.key} value={option.key}>
                {option.label}
              </option>
            ))}
        </select>

        {locked && <input type="hidden" name={name} value={value} />}
      </Field>
    );
  };

  return (
    <div className="w-full min-w-0">
      <Panel
        title={mode === "create" ? "Create new tournament" : "Edit tournament"}
        description={
          mode === "create"
            ? "Set up a tournament"
            : "Update tournament details"
        }
      >
        <form
          onSubmit={onSubmit}
          onChange={handleFormChange}
          noValidate
          className="space-y-6"
        >
          {/* Locked information */}
          {locked && (
            <p className="border border-zs-amber/40 bg-zs-amber/10 px-4 py-3 text-sm text-zs-ink rounded-md">
              This tournament has started. Format, categories, dates and points
              are locked.
            </p>
          )}

          {/* Basics */}
          <Panel title="Basics">
            <FormGrid columns={2}>
              {mode === "create" &&
                (leagues.length === 1 ? (
                  <>
                    <input
                      type="hidden"
                      name="leagueId"
                      value={leagues[0].id}
                    />

                    <p className="text-sm text-zs-muted sm:col-span-2">
                      League:{" "}
                      <span className="text-zs-ink">{leagues[0].name}</span>
                    </p>
                  </>
                ) : (
                  <Field
                    id="t-leagueId"
                    label="League"
                    error={err.leagueId}
                    className="sm:col-span-2"
                  >
                    <select
                      id="t-leagueId"
                      name="leagueId"
                      defaultValue={currentInitial.leagueId}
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

              {input("name", "Tournament name")}

              <Field
                id="t-description"
                label="Description (optional)"
                error={err.description}
                className="sm:col-span-2"
              >
                <textarea
                  id="t-description"
                  name="description"
                  rows={3}
                  defaultValue={currentInitial.description}
                  className={`${fieldInput} h-auto py-2`}
                />
              </Field>
            </FormGrid>
          </Panel>

          {/* Category */}
          <Panel title="Category">
            <FormGrid columns={3}>
              {select("format", "Format", options.formats)}

              {select(
                "genderCategory",
                "Gender category",
                options.genderCategories,
              )}

              {select("ageGroup", "Age group", options.ageGroups)}
            </FormGrid>

            <p className="mt-2 text-xs text-zs-muted">
              Age is measured on the start date.
            </p>
          </Panel>

          {/* Structure and format */}
          <Panel
            title="Structure & Format"
            description="Configure tournament structure, tie-breakers, and visibility."
          >
            <FormGrid columns={2}>
              <Field id="t-template" label="Structure Template">
                <select
                  id="t-template"
                  name="template"
                  defaultValue={currentInitial.template ?? "league"}
                  className={fieldInput}
                >
                  <option value="league">League (Round Robin)</option>

                  <option value="groups_knockout">Groups then knockout</option>

                  <option value="knockout">Knockout</option>
                </select>
              </Field>

              <Field id="t-visibility" label="Visibility">
                <select
                  id="t-visibility"
                  name="visibility"
                  defaultValue={currentInitial.visibility ?? "private"}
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
                  defaultValue={currentInitial.legs ?? "1"}
                  className={fieldInput}
                >
                  <option value="1">Single Leg</option>
                  <option value="2">Home & Away (2 Legs)</option>
                </select>
              </Field>

              <Field
                id="t-groups"
                label="Number of Groups (if applicable)"
                hint="For Group Stage + Knockout"
              >
                <input
                  id="t-groups"
                  name="groups"
                  type="number"
                  defaultValue={currentInitial.groups ?? 2}
                  className={fieldInput}
                />
              </Field>
            </FormGrid>

            {/* Tie-breaker priority */}
            <div className="mt-6 space-y-3 border-t border-zs-line pt-4">
              <p className="text-sm text-zs-muted">
                Tie-Breaker Ranking Priority
              </p>

              <p className="text-xs text-zs-muted">
                Standings points (Win: 3pt, Draw: 1pt, Loss: 0pt) always rank
                1st. Set the order for secondary tie-breakers below:
              </p>

              <FormGrid columns={2} className="gap-3">
                {tiebreakerOrder.map((tbKey, index) => (
                  <div
                    key={tbKey}
                    className="flex items-center gap-3 rounded-md p-2"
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
                      onChange={(e) =>
                        handlePriorityChange(
                          index,
                          e.target.value as Tiebreaker,
                        )
                      }
                      className={`${fieldInput} py-1 text-sm`}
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

              {/* Hidden inputs send the ordered array to the server action */}
              {tiebreakerOrder.map((tbKey) => (
                <input
                  key={tbKey}
                  type="hidden"
                  name="tiebreakers"
                  value={tbKey}
                />
              ))}

              {err.tiebreakers && (
                <p className="mt-1 text-xs text-zs-coral">{err.tiebreakers}</p>
              )}
            </div>
          </Panel>

          {/* Schedule */}
          <Panel
            title="Schedule"
            description="A one-day event has the same start and end date."
          >
            <FormGrid columns={3}>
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
            </FormGrid>
          </Panel>

          {/* Limits */}
          <Panel title="Limits" description="Leave blank for no limit.">
            <FormGrid columns={2}>
              {input("maxTeams", "Max teams", {
                type: "number",
              })}

              {input("rosterLimit", "Roster limit per team", {
                type: "number",
              })}
            </FormGrid>
          </Panel>

          {/* Points */}
          {mode === "edit" && (
            <Panel
              title="Points"
              description="Used for the standings. Win, draw, then loss."
            >
              <FormGrid columns={3}>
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
              </FormGrid>
            </Panel>
          )}

          {/* Server action error */}
          {state.status === "error" && state.message && (
            <p
              role="alert"
              className="border border-zs-coral/40 bg-zs-coral/10 px-4 py-3 text-sm text-zs-coral"
            >
              {state.message}
            </p>
          )}

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Link
              href={cancelHref}
              className={cn(
                buttonSecondary,
                "flex w-full cursor-pointer justify-center rounded-sm font-sans text-[14px] font-normal capitalize sm:w-auto",
              )}
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={pending}
              className={cn(
                buttonPrimary,
                "group flex w-full cursor-pointer justify-center gap-2 rounded-sm font-sans text-[14px] font-normal capitalize disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto",
              )}
            >
              {pending ? (
                <>
                  <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  {mode === "create" ? "Creating..." : "Saving..."}
                </>
              ) : mode === "create" ? (
                <>
                  <PlusIcon
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                  Create tournament
                </>
              ) : (
                <>
                  <CheckCheck
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                  Save changes
                </>
              )}
            </button>
          </div>
        </form>
      </Panel>
    </div>
  );
}
