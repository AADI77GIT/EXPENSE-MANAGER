import { redirect } from "next/navigation";

import { ExpenseManager } from "@/components/expense-manager";
import { ensureDefaultCategories } from "@/lib/categories";
import { buildExpenseWhere, decimalToNumber } from "@/lib/expense-queries";
import { getCurrentUser } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";

export default async function ExpensesPage({
  searchParams
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  await ensureDefaultCategories(user.id);
  const url = new URL("http://local/expenses");
  Object.entries(searchParams).forEach(([key, value]) => {
    if (typeof value === "string" && value) url.searchParams.set(key, value);
  });

  const [expenses, categories] = await Promise.all([
    getPrisma().expense.findMany({
      where: buildExpenseWhere(user.id, url),
      include: { category: true },
      orderBy: { date: "desc" }
    }),
    getPrisma().category.findMany({
      where: { userId: user.id },
      orderBy: [{ isDefault: "desc" }, { name: "asc" }]
    })
  ]);

  return (
    <div className="space-y-10">
      <div className="synapse-hero-wrap synapse-enter">
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-cyan-200/90">Ledger</p>
        <h1 className="mt-4 max-w-3xl text-5xl font-normal leading-[0.92] tracking-[-0.04em] text-white sm:text-6xl font-serif">
          Expense <span className="synapse-shimmer">vector</span>
        </h1>
        <p className="synapse-enter synapse-enter-delay-1 mt-5 max-w-2xl text-lg font-light leading-relaxed text-neutral-400">
          Add spending, correct mistakes, and export filtered rows — all inside glass telemetry panels tuned for rapid entry.
        </p>
      </div>

      <div className="synapse-enter synapse-enter-delay-2">
        <ExpenseManager
          categories={categories}
          expenses={expenses.map((expense) => ({
            id: expense.id,
            title: expense.title,
            amount: decimalToNumber(expense.amount),
            date: expense.date.toISOString(),
            notes: expense.notes,
            categoryId: expense.categoryId,
            category: {
              id: expense.category.id,
              name: expense.category.name,
              color: expense.category.color
            }
          }))}
        />
      </div>
    </div>
  );
}
