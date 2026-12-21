"use client";

import { LogOutIcon } from "lucide-react";
import { useFormStatus } from "react-dom";
import { signOutAction } from "@/features/auth/actions";
import { cn } from "@/utils/cn";

function SubmitButton({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-label={compact ? "Log out" : undefined}
      title={compact ? "Log out" : undefined}
      className={cn(
        "flex w-full rounded-sm items-center gap-3 px-4 py-2.5 font-sans text-[15px] tracking-wider text-red-400 cursor-pointer transition-all duration-200",
        "hover:bg-red-500/25 hover:text-red-400 disabled:opacity-60",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zs-lime font-normal",
        compact && "justify-center px-0",
        className,
      )}
    >
      <LogOutIcon className="size-4 shrink-0" aria-hidden />
      <span
        className={cn(
          "overflow-hidden whitespace-nowrap transition-all duration-200",
          compact ? "max-w-0 opacity-0" : "max-w-40 opacity-100",
        )}
      >
        {pending ? "Logging out…" : "Log out"}
      </span>
    </button>
  );
}

/** A real form posting to a server action, so it works before JS loads too. */
export function SignOutButton({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <form action={signOutAction}>
      <SubmitButton className={className} compact={compact} />
    </form>
  );
}
