"use client";

type TickerItem = { label: string; value: string; valueClassName?: string };

export function SynapseMetricsTicker({ items }: { items: TickerItem[] }) {
  if (!items.length) return null;
  const loop = [...items, ...items];

  return (
    <div className="relative overflow-hidden border-y border-white/[0.05] bg-black/40 py-3">
      <div className="synapse-ticker-track flex w-max gap-12 whitespace-nowrap px-6">
        {loop.map((item, index) => (
          <div key={`${item.label}-${item.value}-${index}`} className="inline-flex items-baseline gap-3">
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-500">{item.label}</span>
            <span className={`font-mono text-base text-white ${item.valueClassName ?? ""}`}>{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
