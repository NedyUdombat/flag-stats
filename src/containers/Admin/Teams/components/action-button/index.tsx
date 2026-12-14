"use client";

import { buttonPrimary, buttonSecondary } from "@/containers/Account/styles";
import type { TeamActionState } from "@/features/teams/team.types";
import { cn } from "@/utils/cn";
import { buttonDanger, buttonLink } from "../../styles";
import { useActionButton } from "./use-action-button";

const variants = {
  link: buttonLink,
  danger: buttonDanger,
  secondary: buttonSecondary,
  primary: buttonPrimary,
} as const;

interface Props {
  action: () => Promise<TeamActionState>;
  label: string | React.ReactNode;
  pendingLabel?: string;
  confirm?: string;
  variant?: keyof typeof variants;
}

export function ActionButton({
  action,
  label,
  pendingLabel = "Working…",
  confirm,
  variant = "link",
}: Props) {
  const { pending, error, run } = useActionButton(action, confirm);
  return (
    <span className="inline-flex w-full flex-col items-end gap-1">
      <button
        type="button"
        onClick={run}
        disabled={pending}
        className={cn(
          variants[variant],
          "rounded-sm font-data font-normal! cursor-pointer capitalize w-full",
        )}
      >
        {pending ? pendingLabel : label}
      </button>
      {error && (
        <span
          role="alert"
          className="max-w-xs text-right text-xs text-zs-coral"
        >
          {error}
        </span>
      )}
    </span>
  );
}
