import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";

import { requireUserId } from "@/lib/auth";
import { decimalToNumber, getCurrentMonthKey } from "@/lib/expense-queries";
import { getPrisma } from "@/lib/prisma";
import { budgetSchema } from "@/lib/validations";

export async function GET(request: Request) {
  try {
    const userId = await requireUserId();
    const url = new URL(request.url);
    const month = url.searchParams.get("month") || getCurrentMonthKey();
    const budgets = await getPrisma().budget.findMany({
      where: { userId, month },
      include: { category: true },
      orderBy: { category: { name: "asc" } }
    });

    return NextResponse.json(
      budgets.map((budget) => ({
        id: budget.id,
        month: budget.month,
        monthlyLimit: decimalToNumber(budget.monthlyLimit),
        category: budget.category
      }))
    );
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(request: Request) {
  try {
    const userId = await requireUserId();
    const parsed = budgetSchema.safeParse(await request.json());

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
    }

    const category = await getPrisma().category.findFirst({
      where: { id: parsed.data.categoryId, userId }
    });

    if (!category) {
      return NextResponse.json({ error: "Category not found." }, { status: 404 });
    }

    const budget = await getPrisma().budget.upsert({
      where: {
        userId_categoryId_month: {
          userId,
          categoryId: parsed.data.categoryId,
          month: parsed.data.month
        }
      },
      create: {
        userId,
        categoryId: parsed.data.categoryId,
        month: parsed.data.month,
        monthlyLimit: new Prisma.Decimal(parsed.data.monthlyLimit)
      },
      update: {
        monthlyLimit: new Prisma.Decimal(parsed.data.monthlyLimit)
      },
      include: { category: true }
    });

    return NextResponse.json({
      id: budget.id,
      month: budget.month,
      monthlyLimit: decimalToNumber(budget.monthlyLimit),
      category: budget.category
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to save budget.";
    return NextResponse.json({ error: message }, { status: message === "Unauthorized" ? 401 : 400 });
  }
}
