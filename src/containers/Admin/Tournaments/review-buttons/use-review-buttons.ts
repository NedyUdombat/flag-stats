"use client";

import { useState, useTransition } from "react";
import type { TournamentActionState } from "@/features/tournaments/tournament.types";

export function useReviewButtons(
  review: (approve: boolean, reason: string) => Promise<TournamentActionState>,
  requireReason = false,
) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");

  const run = (approve: boolean) => {
    if (
      !approve &&
      requireReason &&
      (reason.trim().length < 3 || reason.trim().length > 300)
    ) {
      setError("Enter a rejection reason between 3 and 300 characters.");
      return;
    }
    startTransition(async () => {
      setError(null);
      const res = await review(approve, reason);
      if (res.status === "error")
        setError(res.message ?? "Something went wrong.");
      else {
        setRejecting(false);
        setReason("");
      }
    });
  };
  return { pending, error, rejecting, setRejecting, reason, setReason, run };
}
