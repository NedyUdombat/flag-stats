export default function PublicTournamentLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading tournament"
      className="dark min-h-screen bg-background pb-20 text-white"
    >
      <div className="border-b border-white/10 bg-neutral-black">
        <div className="mx-auto max-w-6xl animate-pulse px-4 py-12 sm:px-6">
          <div className="h-3 w-28 rounded bg-white/10" />
          <div className="mt-5 h-10 max-w-xl rounded bg-white/10 sm:h-14" />
          <div className="mt-4 h-4 max-w-2xl rounded bg-white/5" />
          <div className="mt-7 flex gap-3">
            <div className="h-9 w-36 rounded bg-white/10" />
            <div className="h-9 w-24 rounded bg-white/5" />
          </div>
        </div>
      </div>
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-8 sm:px-6">
        {["teams", "fixtures", "standings", "bracket"].map((section) => (
          <section key={section} className="animate-pulse">
            <div className="mb-4 h-7 w-48 rounded bg-white/10" />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div className="h-20 rounded-xl bg-white/[0.04]" />
              <div className="h-20 rounded-xl bg-white/[0.04]" />
              <div className="h-20 rounded-xl bg-white/[0.04]" />
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
