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
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-semibold tracking-normal">Budgets</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Set one monthly limit per category.</p>
      </header>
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
  );
}
