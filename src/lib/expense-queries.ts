import { endOfMonth, format, startOfMonth } from "date-fns";
import { Prisma } from "@prisma/client";

import { getPrisma } from "@/lib/prisma";
import { expenseFilterSchema } from "@/lib/validations";

export function getCurrentMonthKey() {
  return format(new Date(), "yyyy-MM");
}

export function getCurrentMonthRange() {
  const now = new Date();
  return {
    start: startOfMonth(now),
    end: endOfMonth(now)
  };
}

export function decimalToNumber(value: Prisma.Decimal | number | string) {
  return Number(value);
}

export function buildExpenseWhere(userId: string, url: URL): Prisma.ExpenseWhereInput {
  const parsed = expenseFilterSchema.safeParse({
    startDate: url.searchParams.get("startDate") || undefined,
    endDate: url.searchParams.get("endDate") || undefined,
    categoryId: url.searchParams.get("categoryId") || undefined,
    minAmount: url.searchParams.get("minAmount") || undefined,
    maxAmount: url.searchParams.get("maxAmount") || undefined
  });

  const filters = parsed.success ? parsed.data : {};
  const where: Prisma.ExpenseWhereInput = { userId };

  if (filters.categoryId) {
    where.categoryId = filters.categoryId;
  }

  if (filters.startDate || filters.endDate) {
    where.date = {};
    if (filters.startDate) where.date.gte = new Date(`${filters.startDate}T00:00:00`);
    if (filters.endDate) where.date.lte = new Date(`${filters.endDate}T23:59:59`);
  }

  if (filters.minAmount || filters.maxAmount) {
    where.amount = {};
    if (filters.minAmount) where.amount.gte = new Prisma.Decimal(filters.minAmount);
    if (filters.maxAmount) where.amount.lte = new Prisma.Decimal(filters.maxAmount);
  }

  return where;
}

export async function getDashboardData(userId: string) {
  const prisma = getPrisma();
  const month = getCurrentMonthKey();
  const { start, end } = getCurrentMonthRange();

  const [expenses, budgets, categories, recentTransactions] = await Promise.all([
    prisma.expense.findMany({
      where: {
        userId,
        date: {
          gte: start,
          lte: end
        }
      },
      include: { category: true },
      orderBy: { date: "desc" }
    }),
    prisma.budget.findMany({
      where: { userId, month },
      include: { category: true },
      orderBy: { category: { name: "asc" } }
    }),
    prisma.category.findMany({
      where: { userId },
      orderBy: [{ isDefault: "desc" }, { name: "asc" }]
    }),
    prisma.expense.findMany({
      where: { userId },
      include: { category: true },
      orderBy: { date: "desc" },
      take: 10
    })
  ]);

  const totalSpent = expenses.reduce((sum, expense) => sum + decimalToNumber(expense.amount), 0);
  const totalBudget = budgets.reduce((sum, budget) => sum + decimalToNumber(budget.monthlyLimit), 0);

  const byCategory = categories.map((category) => {
    const spent = expenses
      .filter((expense) => expense.categoryId === category.id)
      .reduce((sum, expense) => sum + decimalToNumber(expense.amount), 0);
    const budget = budgets.find((item) => item.categoryId === category.id);

    return {
      id: category.id,
      name: category.name,
      color: category.color,
      spent,
      budget: budget ? decimalToNumber(budget.monthlyLimit) : 0
    };
  });

  const dailySpending = Array.from({ length: end.getDate() }, (_, index) => {
    const day = index + 1;
    const total = expenses
      .filter((expense) => expense.date.getDate() === day)
      .reduce((sum, expense) => sum + decimalToNumber(expense.amount), 0);
    return {
      day: String(day).padStart(2, "0"),
      total
    };
  });

  return {
    month,
    totalSpent,
    totalBudget,
    byCategory,
    dailySpending,
    recentTransactions: recentTransactions.map((expense) => ({
      id: expense.id,
      title: expense.title,
      amount: decimalToNumber(expense.amount),
      date: expense.date.toISOString(),
      category: {
        id: expense.category.id,
        name: expense.category.name,
        color: expense.category.color
      },
      notes: expense.notes
    }))
  };
}
