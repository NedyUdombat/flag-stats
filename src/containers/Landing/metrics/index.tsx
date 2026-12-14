type Metric = { value: string; label: string };

export function Metrics({ metrics }: { metrics: Metric[] }) {
  return (
    <section
      id="metrics"
      className="bg-neutral-black py-4 px-8 md:py-16 md:px-40 grid grid-cols-2 sm:grid-cols-4"
    >
      {metrics.map(({ value, label }) => (
        <div
          key={label}
          className="border-neutral-gray-1 text-center first:border-0 sm:border-l"
        >
          <div className="font-sans text-[64px] font-black tracking-[-4px] text-accent-gold">
            {value}
          </div>
          <div className="mt-1 font-data text-[14px] uppercase tracking-[.12em] text-neutral-gray-2">
            {label}
          </div>
        </div>
      ))}
    </section>
  );
}
