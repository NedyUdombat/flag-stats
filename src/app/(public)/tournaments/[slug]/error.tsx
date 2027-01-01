"use client";

export default function PublicTournamentError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="dark flex min-h-[60vh] items-center justify-center bg-background px-4 text-white">
      <section
        role="alert"
        className="w-full max-w-lg rounded-xl border border-white/10 bg-neutral-950 p-7 text-center"
      >
        <p className="font-mono text-[10px] uppercase tracking-widest text-brand-lime">
          Tournament unavailable
        </p>
        <h1 className="mt-2 font-display text-2xl font-black uppercase">
          We couldn’t load this tournament
        </h1>
        <p className="mt-3 text-sm leading-6 text-white/55">
          The tournament information could not be loaded right now. Please try
          again in a moment.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 min-h-10 rounded-md border border-brand-lime/40 px-4 text-xs font-mono font-bold uppercase text-brand-lime hover:bg-brand-lime/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-lime"
        >
          Try again
        </button>
      </section>
    </main>
  );
}
