"use client";

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCheck,
  PlusIcon,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { Panel } from "@/containers/Account/shared/panel";
import {
  buttonPrimary,
  buttonSecondary,
  fieldInput,
} from "@/containers/Account/styles";
import type { RefOption } from "@/features/tournaments/tournament.types";
import { cn } from "@/utils/cn";
import { useTournamentFormSteps } from "./tournament-form.logic";
import { BasicsStep } from "./tournament-form-steps/basics-step";
import { CategoryStep } from "./tournament-form-steps/category-step";
import { LimitsStep } from "./tournament-form-steps/limits-step";
import { PointsStep } from "./tournament-form-steps/points-step";
import { ScheduleStep } from "./tournament-form-steps/schedule-step";
import { Field } from "./tournament-form-steps/shared";
import { StructureStep } from "./tournament-form-steps/structure-step";
import {
  TournamentFormTabs,
  type TournamentStepProp,
} from "./tournament-form-tabs";
import type { TournamentFormInitial, TournamentFormProps } from "./types";
import { useTournamentForm } from "./use-tournament-form";

export function TournamentForm({
  mode,
  action,
  options,
  leagues = [],
  initial,
  locked = false,
  cancelHref,
}: TournamentFormProps) {
  const f = useTournamentForm({ action, initial, mode });

  const navigation = useTournamentFormSteps(mode);

  const err = f.state.fieldErrors ?? {};
  const currentInitial = f.currentInitial;

  /**
   * Shared input renderer.
   * Locked inputs are disabled but still submitted as hidden values.
   */
  const input = (
    name: keyof TournamentFormInitial,
    label: string,
    config: {
      type?: string;
      hint?: string;
      lock?: boolean;
      className?: string;
    } = {},
  ): ReactNode => {
    const isLocked = Boolean(config.lock && locked);

    return (
      <Field
        id={`t-${name}`}
        label={label}
        error={err[name]}
        hint={config.hint}
        className={config.className}
      >
        <input
          id={`t-${name}`}
          name={isLocked ? undefined : name}
          type={config.type ?? "text"}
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
  ): ReactNode => {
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

  const pane = (index: number) =>
    navigation.step === index
      ? "min-w-0 w-full space-y-6 rounded-xl"
      : "hidden";

  const stepProps = {
    initial: currentInitial,
    errors: err,
    input,
    select,
  };

  function renderStep(key: string): ReactNode {
    switch (key) {
      case "basics":
        return <BasicsStep {...stepProps} mode={mode} leagues={leagues} />;

      case "category":
        return <CategoryStep {...stepProps} options={options} />;

      case "structure":
        return (
          <StructureStep
            {...stepProps}
            locked={locked}
            tiebreakerOrder={f.tiebreakerOrder}
            onPriorityChange={f.handlePriorityChange}
          />
        );

      case "schedule":
        return <ScheduleStep {...stepProps} />;

      case "limits":
        return <LimitsStep {...stepProps} />;

      case "points":
        return <PointsStep {...stepProps} />;

      default:
        return null;
    }
  }

  return (
    <div className="w-full min-w-0">
      <Panel
        title={mode === "create" ? "Create new tournament" : "Edit tournament"}
        description={
          mode === "create"
            ? "Set up your tournament in a few steps."
            : "Update your tournament details."
        }
      >
        <form
          onSubmit={f.onSubmit}
          onChange={f.handleFormChange}
          noValidate
          className="w-full min-w-0 space-y-5 sm:space-y-6"
        >
          {/* Locked information */}
          {locked && (
            <p className="rounded-md border border-zs-amber/40 bg-zs-amber/10 px-4 py-3 text-sm text-zs-ink">
              This tournament has started. Format, categories, dates and points
              are locked.
            </p>
          )}

          {/* Step navigation */}
          <TournamentFormTabs
            step={navigation.step}
            steps={navigation.steps as TournamentStepProp[]}
            goTo={navigation.goTo}
            canGo={navigation.canGo}
          />

          {/* Form steps */}
          <div className="w-full min-w-0">
            {navigation.steps.map((item, index) => (
              <div key={item.key} data-step={index} className={pane(index)}>
                {renderStep(item.key)}
              </div>
            ))}
          </div>

          {/* Server action error */}
          {f.state.status === "error" && f.state.message && (
            <p
              role="alert"
              className="rounded-md border border-zs-coral/40 bg-zs-coral/10 px-4 py-3 text-sm text-zs-coral"
            >
              {f.state.message}
            </p>
          )}

          {/* Footer */}
          <div className="flex min-w-0 flex-col gap-4 sm:gap-5">
            <span className="ml-auto font-data text-[11px] uppercase tracking-[.12em] text-slate-500">
              Step {navigation.step + 1} of {navigation.steps.length}
            </span>

            <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              {/* Secondary actions */}
              <div className="flex min-w-0 flex-wrap items-center gap-3">
                {!navigation.isFirst && (
                  <button
                    type="button"
                    onClick={navigation.back}
                    className={cn(
                      buttonSecondary,
                      "flex min-h-11 flex-1 items-center justify-center gap-2 rounded-sm px-4 font-sans text-sm font-normal capitalize sm:flex-none",
                    )}
                  >
                    <ArrowLeftIcon className="size-4 shrink-0" aria-hidden />
                    Back
                  </button>
                )}

                <Link
                  href={cancelHref}
                  className={cn(
                    buttonSecondary,
                    "flex min-h-11 flex-1 items-center justify-center rounded-sm px-4 font-sans text-sm font-normal capitalize sm:flex-none",
                  )}
                >
                  Cancel
                </Link>
              </div>

              {/* Primary actions */}
              <div className="flex min-w-0 flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                {!navigation.isLast && (
                  <button
                    type="button"
                    onClick={navigation.next}
                    className={cn(
                      buttonPrimary,
                      "flex min-h-11 w-full items-center justify-center gap-2 rounded-sm px-5 font-sans text-sm font-normal capitalize sm:w-auto",
                    )}
                  >
                    Next
                    <ArrowRightIcon className="size-4 shrink-0" aria-hidden />
                  </button>
                )}

                {navigation.isLast && (
                  <button
                    type="submit"
                    disabled={f.pending}
                    className={cn(
                      buttonPrimary,
                      "flex min-h-11 w-full items-center justify-center gap-2 rounded-sm px-5 font-sans text-sm font-normal capitalize disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto",
                    )}
                  >
                    {f.pending ? (
                      <>
                        <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                        {mode === "create" ? "Creating…" : "Saving…"}
                      </>
                    ) : mode === "create" ? (
                      <>
                        <PlusIcon className="size-4" aria-hidden />
                        Create tournament
                      </>
                    ) : (
                      <>
                        <CheckCheck className="size-4" aria-hidden />
                        Save changes
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </form>
      </Panel>
    </div>
  );
}
