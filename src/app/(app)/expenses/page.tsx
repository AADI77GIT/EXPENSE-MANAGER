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
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-semibold tracking-normal">Expenses</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Add spending, correct mistakes, and export filtered rows.</p>
      </header>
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
  );
}
