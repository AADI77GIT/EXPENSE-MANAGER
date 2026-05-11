import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";

import { requireUserId } from "@/lib/auth";
import { buildExpenseWhere, decimalToNumber } from "@/lib/expense-queries";
import { getPrisma } from "@/lib/prisma";
import { expenseSchema } from "@/lib/validations";

export async function GET(request: Request) {
  try {
    const userId = await requireUserId();
    const url = new URL(request.url);
    const expenses = await getPrisma().expense.findMany({
      where: buildExpenseWhere(userId, url),
      include: { category: true },
      orderBy: { date: "desc" }
    });

    return NextResponse.json(
      expenses.map((expense) => ({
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
      }))
    );
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(request: Request) {
  try {
    const userId = await requireUserId();
    const parsed = expenseSchema.safeParse(await request.json());

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
    }

    const category = await getPrisma().category.findFirst({
      where: { id: parsed.data.categoryId, userId }
    });

    if (!category) {
      return NextResponse.json({ error: "Category not found." }, { status: 404 });
    }

    const expense = await getPrisma().expense.create({
      data: {
        userId,
        title: parsed.data.title,
        amount: new Prisma.Decimal(parsed.data.amount),
        date: new Date(`${parsed.data.date}T00:00:00`),
        categoryId: parsed.data.categoryId,
        notes: parsed.data.notes || null
      },
      include: { category: true }
    });

    return NextResponse.json(
      {
        id: expense.id,
        title: expense.title,
        amount: decimalToNumber(expense.amount),
        date: expense.date.toISOString(),
        notes: expense.notes,
        categoryId: expense.categoryId,
        category: expense.category
      },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create expense.";
    return NextResponse.json({ error: message }, { status: message === "Unauthorized" ? 401 : 400 });
  }
}
