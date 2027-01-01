export default function FixturesLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading fixtures"
      className="min-h-screen bg-neutral-black px-4 py-10 text-white sm:px-6"
    >
      <div className="mx-auto max-w-6xl animate-pulse">
        <div className="h-3 w-32 rounded bg-white/10" />
        <div className="mt-4 h-12 max-w-lg rounded bg-white/10" />
        <div className="mt-4 h-4 max-w-xl rounded bg-white/5" />
        <div className="mt-9 h-28 rounded-xl border border-white/10 bg-white/[0.03]" />
        <div className="mt-8 space-y-3">
          <div className="h-5 w-40 rounded bg-white/10" />
          <div className="h-24 rounded-xl bg-white/[0.04]" />
          <div className="h-24 rounded-xl bg-white/[0.04]" />
          <div className="h-24 rounded-xl bg-white/[0.04]" />
        </div>
      </div>
    </main>
  );
}
