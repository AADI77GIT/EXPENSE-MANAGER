import Link from "next/link";
import { redirect } from "next/navigation";
import { Flame, Shield, Sparkles } from "lucide-react";

import { BudgetProgressList } from "@/components/budget-progress-list";
import { DashboardCharts } from "@/components/dashboard-charts";
import { DashboardCodePanel } from "@/components/synapse/dashboard-code-panel";
import { SynapseMetricsTicker } from "@/components/synapse/synapse-metrics-ticker";
import { RecentTransactions } from "@/components/recent-transactions";
import { ensureDefaultCategories } from "@/lib/categories";
import { INR_FORMATTER } from "@/lib/constants";
import { getCurrentUser } from "@/lib/auth";
import { getDashboardData } from "@/lib/expense-queries";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  await ensureDefaultCategories(user.id);
  const data = await getDashboardData(user.id);
  const remaining = data.totalBudget - data.totalSpent;
  const categoryCount = data.byCategory.length;

  const tickerItems = [
    { label: "Cycle", value: data.month },
    { label: "Deployed", value: INR_FORMATTER.format(data.totalSpent), valueClassName: "text-cyan-300" },
    { label: "Cap", value: INR_FORMATTER.format(data.totalBudget), valueClassName: "text-violet-200" },
    { label: "Runway", value: INR_FORMATTER.format(remaining), valueClassName: "text-emerald-300" },
    { label: "Vectors", value: `${categoryCount} categories`, valueClassName: "text-white" },
    { label: "Signal", value: data.recentTransactions.length ? "Live" : "Idle", valueClassName: "text-emerald-300" }
  ];

  const metrics = [
    {
      title: "Total spent",
      value: INR_FORMATTER.format(data.totalSpent),
      blurb: "Burn this month",
      icon: Flame,
      accent: "from-orange-500/30 to-rose-500/10"
    },
    {
      title: "Total budget",
      value: INR_FORMATTER.format(data.totalBudget),
      blurb: "Allocated ceiling",
      icon: Shield,
      accent: "from-violet-500/35 to-cyan-500/10"
    },
    {
      title: "Remaining",
      value: INR_FORMATTER.format(remaining),
      blurb: "Headroom before redlines",
      icon: Sparkles,
      accent: "from-cyan-400/30 to-emerald-500/10"
    }
  ];

  return (
    <div className="space-y-10">
      <div className="synapse-hero-wrap synapse-enter">
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-violet-200/90">{data.month}</p>
        <h1 className="mt-4 max-w-4xl text-5xl font-normal leading-[0.92] tracking-[-0.045em] text-white sm:text-6xl md:text-7xl font-serif">
          Neural <span className="synapse-shimmer">dashboard</span>
        </h1>
        <p className="synapse-enter synapse-enter-delay-1 mt-5 max-w-2xl text-lg font-light leading-relaxed text-neutral-400">
          This month’s expenses, budgets, and recent activity — rendered with glass telemetry, violet/cyan glow fields, and
          monospace telemetry rails.
        </p>
        <div className="synapse-enter synapse-enter-delay-3 mt-8 flex flex-wrap items-center gap-4">
          <Link href="/expenses" className="synapse-shiny-button inline-flex">
            <span className="relative z-10 block rounded-full bg-[#0a0a0a] px-10 py-3 text-sm font-semibold tracking-wide text-white">
              Add expense
            </span>
          </Link>
          <Link
            className="text-sm font-semibold text-cyan-200/90 underline-offset-8 transition-colors duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-white hover:underline"
            href="/budgets"
          >
            Calibrate budgets →
          </Link>
        </div>
      </div>

      <div className="synapse-enter synapse-enter-delay-1 overflow-hidden rounded-2xl border border-white/5">
        <SynapseMetricsTicker items={tickerItems} />
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {metrics.map((metric, index) => {
          const Icon = metric.icon;
          const delayClass = index === 0 ? "synapse-enter-delay-1" : index === 1 ? "synapse-enter-delay-2" : "synapse-enter-delay-3";
          return (
            <div key={metric.title} className={`group synapse-panel synapse-panel-lift synapse-enter p-8 ${delayClass}`}>
              <div
                className={`mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${metric.accent} ring-1 ring-white/10 transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-110 group-hover:rotate-3`}
              >
                <Icon className="h-6 w-6 text-white" />
              </div>
              <p className="font-serif text-2xl tracking-[-0.02em] text-white">{metric.title}</p>
              <p className="mt-3 font-mono text-3xl font-semibold tracking-tight text-white">{metric.value}</p>
              <p className="mt-2 text-sm text-neutral-400">{metric.blurb}</p>
            </div>
          );
        })}
      </div>

      <div className="synapse-enter synapse-enter-delay-2 space-y-5">
        <DashboardCharts categories={data.byCategory} dailySpending={data.dailySpending} />
      </div>

      <div className="synapse-enter synapse-enter-delay-3">
        <DashboardCodePanel
          categoryCount={categoryCount}
          month={data.month}
          totalBudget={data.totalBudget}
          totalSpent={data.totalSpent}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_0.9fr]">
        <BudgetProgressList rows={data.byCategory} />
        <RecentTransactions transactions={data.recentTransactions} />
      </div>
    </div>
  );
}
