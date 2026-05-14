import { redirect } from "next/navigation";

import { BudgetManager } from "@/components/budget-manager";
import { ensureDefaultCategories } from "@/lib/categories";
import { decimalToNumber, getCurrentMonthKey } from "@/lib/expense-queries";
import { getCurrentUser } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";

export default async function BudgetsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  await ensureDefaultCategories(user.id);
  const month = getCurrentMonthKey();
  const [categories, budgets] = await Promise.all([
    getPrisma().category.findMany({
      where: { userId: user.id },
      orderBy: [{ isDefault: "desc" }, { name: "asc" }]
    }),
    getPrisma().budget.findMany({
      where: { userId: user.id, month },
      include: { category: true },
      orderBy: { category: { name: "asc" } }
    })
  ]);

  return (
    <div className="space-y-10">
      <div className="synapse-hero-wrap synapse-enter">
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-violet-200/90">Guardrails</p>
        <h1 className="mt-4 max-w-3xl text-5xl font-normal leading-[0.92] tracking-[-0.04em] text-white sm:text-6xl font-serif">
          Budget <span className="synapse-shimmer">orbit</span>
        </h1>
        <p className="synapse-enter synapse-enter-delay-1 mt-5 max-w-2xl text-lg font-light leading-relaxed text-neutral-400">
          Set one monthly limit per category. Updates overwrite the same month + category pair so you can iterate quickly.
        </p>
      </div>

      <div className="synapse-enter synapse-enter-delay-2">
        <BudgetManager
          categories={categories}
          month={month}
          budgets={budgets.map((budget) => ({
            id: budget.id,
            month: budget.month,
            monthlyLimit: decimalToNumber(budget.monthlyLimit),
            category: {
              id: budget.category.id,
              name: budget.category.name,
              color: budget.category.color
            }
          }))}
        />
      </div>
    </div>
  );
}
