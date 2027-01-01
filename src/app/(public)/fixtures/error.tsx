"use client";

export default function FixturesError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-[55vh] items-center justify-center bg-neutral-black px-4 text-white">
      <section
        role="alert"
        className="w-full max-w-lg rounded-xl border border-white/10 bg-neutral-950 p-7 text-center"
      >
        <p className="font-mono text-[10px] uppercase tracking-widest text-accent-gold">
          Fixture directory
        </p>
        <h1 className="mt-2 font-display text-2xl font-black uppercase">
          Fixtures are temporarily unavailable
        </h1>
        <p className="mt-3 text-sm leading-6 text-white/55">
          We couldn’t load the fixture directory. Your filters have not been
          changed.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 min-h-10 rounded-sm border border-accent-gold/40 px-4 text-xs font-semibold uppercase tracking-wider text-accent-gold hover:bg-accent-gold/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-gold"
        >
          Try again
        </button>
      </section>
    </main>
  );
}
