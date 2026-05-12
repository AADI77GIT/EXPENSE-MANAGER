import Link from "next/link";

import { Aurora } from "@/components/synapse/aurora";
import { MagicBento } from "@/components/synapse/magic-bento";

const tickerItems = [
  ["Monthly budget", "Category caps"],
  ["CSV export", "Filtered rows"],
  ["Default categories", "7 included"],
  ["Auth", "User scoped"],
  ["Charts", "Pie + daily bars"],
  ["Database", "Neon Postgres"]
];

function MetricsTicker() {
  const items = [...tickerItems, ...tickerItems];
  return (
    <div className="relative overflow-hidden border-y border-white/5 bg-black/40 py-4">
      <div className="synapse-ticker-track flex w-max items-center gap-10 px-6">
        {items.map(([label, value], index) => (
          <div key={`${label}-${index}`} className="flex items-center gap-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-neutral-500">{label}</span>
            <span className="font-mono text-sm text-white md:text-base">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CodeBlock() {
  return (
    <section id="security" className="mx-auto w-full max-w-6xl px-4 py-20 md:px-6">
      <div className="overflow-hidden rounded-[28px] border border-white/10 bg-[#080808]/80 shadow-[0_0_50px_-32px_rgba(6,182,212,0.9)]">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-red-400/50" />
            <span className="h-3 w-3 rounded-full bg-yellow-400/50" />
            <span className="h-3 w-3 rounded-full bg-emerald-400/50" />
          </div>
          <p className="font-mono text-xs text-neutral-500">app/api/expenses/route.ts</p>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-200/70">scoped</span>
        </div>
        <pre className="overflow-x-auto p-6 text-sm leading-7 text-neutral-300 md:p-8"><code>{`// Every request is tied to the signed-in user
const userId = await requireUserId();

const expenses = await prisma.expense.findMany({
  where: { userId, date: { gte: start, lte: end } },
  include: { category: true },
  orderBy: { date: "desc" }
});

return NextResponse.json(expenses);`}</code></pre>
      </div>
    </section>
  );
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#030303] text-white void-grid">
      <div className="absolute inset-x-0 top-0 h-[760px] opacity-70">
        <Aurora colorStops={["#8B5CF6", "#06B6D4", "#10B981"]} amplitude={0.85} blend={0.6} speed={0.42} />
      </div>
      <div className="synapse-orb left-[8%] top-32 h-72 w-72 bg-violet-500/25" />
      <div className="synapse-orb right-[10%] top-56 h-80 w-80 bg-cyan-500/20 [animation-delay:1.6s]" />
      <div className="synapse-orb bottom-40 left-[42%] h-64 w-64 bg-emerald-500/10 [animation-delay:3s]" />

      <nav className="synapse-glass fixed left-1/2 top-6 z-50 flex w-[95%] max-w-2xl -translate-x-1/2 items-center justify-between rounded-full px-3 py-2">
        <Link href="/login" className="flex items-center gap-2 pl-2">
          <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-r from-violet-400 to-cyan-300" />
          <span className="font-serif text-xl text-white">My Expenses</span>
        </Link>
        <div className="hidden items-center gap-6 md:flex">
          <a className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400 transition-colors hover:text-white" href="#features">Features</a>
          <a className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400 transition-colors hover:text-white" href="#security">Security</a>
        </div>
        <Link href="/signup" className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-black transition-transform duration-300 ease-synapse hover:scale-105">
          Start
        </Link>
      </nav>

      <section className="relative z-10 mx-auto grid min-h-screen w-full max-w-7xl items-center gap-10 px-4 pb-16 pt-32 md:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:pt-28">
        <div className="max-w-3xl">
          <p className="mb-5 inline-flex rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.24em] text-cyan-100/80 backdrop-blur-xl">
            Personal finance command center
          </p>
          <h1 className="font-serif text-6xl font-normal leading-[0.88] tracking-[-0.05em] text-white sm:text-7xl lg:text-8xl xl:text-9xl">
            Daily money, clearly <span className="synapse-shimmer italic">mapped.</span>
          </h1>
          <p className="mt-8 max-w-2xl text-base font-light leading-8 text-neutral-300 md:text-lg">
            Track expenses, set monthly category budgets, read the month at a glance, and export exactly the rows you need.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link href="/signup" className="synapse-shiny-button px-8 py-4 text-sm font-semibold text-white transition-transform duration-300 ease-synapse hover:scale-[1.03]">
              Create free account
            </Link>
            <Link href="/login" className="text-sm font-semibold text-neutral-300 transition-colors hover:text-white">
              I already have an account
            </Link>
          </div>
        </div>

        <div className="synapse-glass relative overflow-hidden rounded-[32px] p-5 md:p-7">
          <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/70 to-transparent" />
          {children}
        </div>
      </section>

      <div className="relative z-10">
        <MetricsTicker />
        <section id="features" className="mx-auto w-full max-w-7xl px-4 py-20 md:px-6">
          <div className="mb-10 max-w-3xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-violet-300/80">Interactive system</p>
            <h2 className="mt-4 font-serif text-4xl leading-none tracking-[-0.04em] text-white md:text-6xl">
              Built like a ledger, designed like a control room.
            </h2>
          </div>
          <MagicBento glowColor="139, 92, 246" spotlightRadius={320} particleCount={12} />
        </section>
        <CodeBlock />
        <footer className="border-t border-white/5 bg-[#050505] px-4 py-10 md:px-6">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="font-serif text-3xl text-white">My Expenses</p>
              <p className="mt-2 text-sm text-neutral-500">Expense tracking without noise.</p>
            </div>
            <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.22em] text-emerald-300">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </span>
              All systems operational
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}
