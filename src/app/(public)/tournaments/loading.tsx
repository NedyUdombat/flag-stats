export default function PublicTournamentsLoading() {
  const skeletonIds = [
    "tournament-skeleton-1",
    "tournament-skeleton-2",
    "tournament-skeleton-3",
    "tournament-skeleton-4",
    "tournament-skeleton-5",
    "tournament-skeleton-6",
  ];

  return (
    <main
      aria-busy="true"
      aria-label="Loading tournaments"
      className="dark min-h-screen bg-background pb-20 text-white"
    >
      <section className="border-b border-white/10 bg-neutral-black">
        <div className="mx-auto max-w-6xl animate-pulse px-4 py-12 sm:px-6 sm:py-16">
          <div className="h-3 w-36 rounded bg-white/10" />
          <div className="mt-4 h-10 w-64 rounded bg-white/10 sm:h-14 sm:w-80" />
          <div className="mt-4 h-4 max-w-xl rounded bg-white/[0.06]" />
          <div className="mt-2 h-4 w-48 rounded bg-white/[0.06]" />
          <div className="mt-7 h-4 w-32 rounded bg-white/10" />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {skeletonIds.map((id) => (
            <div
              key={id}
              className="min-h-[250px] animate-pulse rounded-xl border border-white/10 bg-neutral-950/70 p-5"
            >
              <div className="flex justify-between gap-4">
                <div className="h-3 w-24 rounded bg-white/10" />
                <div className="h-5 w-20 rounded bg-white/[0.06]" />
              </div>

              <div className="mt-4 h-6 w-4/5 rounded bg-white/10" />
              <div className="mt-3 h-3 w-full rounded bg-white/[0.06]" />
              <div className="mt-2 h-3 w-3/4 rounded bg-white/[0.06]" />

              <div className="mt-8 border-t border-white/10 pt-4">
                <div className="h-3 w-40 rounded bg-white/[0.06]" />
                <div className="mt-4 h-3 w-32 rounded bg-white/[0.06]" />
                <div className="mt-4 h-5 w-24 rounded bg-white/[0.06]" />
              </div>

              <div className="mt-6 h-3 w-32 rounded bg-white/10" />
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
