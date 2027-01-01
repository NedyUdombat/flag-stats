"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { useEffect } from "react";

export default function PublicTournamentsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Public tournaments page error:", error);
  }, [error]);

  return (
    <main className="dark flex min-h-[60vh] items-center justify-center bg-background px-4 py-16 text-white">
      <section
        role="alert"
        className="w-full max-w-lg rounded-xl border border-white/10 bg-neutral-950 p-7 text-center"
      >
        <div className="mx-auto flex size-12 items-center justify-center rounded-full border border-brand-coral/25 bg-brand-coral/10">
          <AlertTriangle className="size-5 text-brand-coral" />
        </div>

        <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-brand-coral">
          Tournament directory unavailable
        </p>

        <h1 className="mt-2 font-display text-2xl font-black uppercase">
          We couldn’t load the tournaments
        </h1>

        <p className="mt-3 text-sm leading-6 text-white/50">
          Something went wrong while loading the public tournament directory.
          Please try again. If the problem continues, come back in a little
          while.
        </p>

        <button
          type="button"
          onClick={reset}
          className="mt-6 inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-brand-lime/40 px-5 font-mono text-[10px] font-bold uppercase tracking-wider text-brand-lime transition hover:bg-brand-lime/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-lime"
        >
          <RefreshCw className="size-3.5" />
          Try again
        </button>

        {error.digest && (
          <p className="mt-5 font-mono text-[10px] text-white/25">
            Reference: {error.digest}
          </p>
        )}
      </section>
    </main>
  );
}
