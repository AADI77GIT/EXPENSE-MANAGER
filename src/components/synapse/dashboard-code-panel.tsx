import { INR_FORMATTER } from "@/lib/constants";

export function DashboardCodePanel({
  month,
  totalSpent,
  totalBudget,
  categoryCount
}: {
  month: string;
  totalSpent: number;
  totalBudget: number;
  categoryCount: number;
}) {
  const remaining = totalBudget - totalSpent;
  const spentStr = INR_FORMATTER.format(totalSpent);
  const budgetStr = INR_FORMATTER.format(totalBudget);
  const remainStr = INR_FORMATTER.format(remaining);

  return (
    <div className="synapse-panel overflow-hidden rounded-3xl border border-white/10 bg-[#080808]/80 p-0 shadow-[0_0_32px_-18px_rgba(6,182,212,0.35)]">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-red-500/40" />
          <span className="h-3 w-3 rounded-full bg-amber-400/40" />
          <span className="h-3 w-3 rounded-full bg-emerald-400/40" />
        </div>
        <p className="font-mono text-[11px] text-neutral-400">ledger.ts</p>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-600">read-only</span>
      </div>
      <pre className="overflow-x-auto p-6 font-mono text-[13px] leading-relaxed">
        <p className="text-neutral-500">{"// live ledger snapshot"}</p>
        <p>
          <span className="text-violet-300">import</span> <span className="text-neutral-300">{"{ ledger }"}</span>{" "}
          <span className="text-violet-300">from</span> <span className="text-emerald-300">{`"@/synapse"`}</span>;
        </p>
        <p> </p>
        <p>
          <span className="text-neutral-400">const month = </span>
          <span className="text-emerald-300">{JSON.stringify(month)}</span>;
        </p>
        <p>
          <span className="text-neutral-400">const totals = </span>
          <span className="text-cyan-300">{`{ spent: ${JSON.stringify(spentStr)}, cap: ${JSON.stringify(budgetStr)} }`}</span>;
        </p>
        <p>
          <span className="text-neutral-400">const runway = </span>
          <span className="text-emerald-300">{JSON.stringify(remainStr)}</span>;
        </p>
        <p>
          <span className="text-neutral-400">const categories = </span>
          <span className="text-violet-200">{categoryCount}</span>;
        </p>
      </pre>
    </div>
  );
}
