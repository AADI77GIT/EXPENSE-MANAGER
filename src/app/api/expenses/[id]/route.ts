import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";

import { requireUserId } from "@/lib/auth";
import { decimalToNumber } from "@/lib/expense-queries";
import { getPrisma } from "@/lib/prisma";
import { expenseSchema } from "@/lib/validations";

type Params = {
  params: {
    id: string;
  };
};

export async function PATCH(request: Request, { params }: Params) {
  try {
    const userId = await requireUserId();
    const parsed = expenseSchema.safeParse(await request.json());

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
    }

    const [expense, category] = await Promise.all([
      getPrisma().expense.findFirst({ where: { id: params.id, userId } }),
      getPrisma().category.findFirst({ where: { id: parsed.data.categoryId, userId } })
    ]);

    if (!expense) return NextResponse.json({ error: "Expense not found." }, { status: 404 });
    if (!category) return NextResponse.json({ error: "Category not found." }, { status: 404 });

    const updated = await getPrisma().expense.update({
      where: { id: params.id },
      data: {
        title: parsed.data.title,
        amount: new Prisma.Decimal(parsed.data.amount),
        date: new Date(`${parsed.data.date}T00:00:00`),
        categoryId: parsed.data.categoryId,
        notes: parsed.data.notes || null
      },
      include: { category: true }
    });

    return NextResponse.json({
      id: updated.id,
      title: updated.title,
      amount: decimalToNumber(updated.amount),
      date: updated.date.toISOString(),
      notes: updated.notes,
      categoryId: updated.categoryId,
      category: updated.category
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update expense.";
    return NextResponse.json({ error: message }, { status: message === "Unauthorized" ? 401 : 400 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const userId = await requireUserId();
    const expense = await getPrisma().expense.findFirst({
      where: { id: params.id, userId }
    });

    if (!expense) {
      return NextResponse.json({ error: "Expense not found." }, { status: 404 });
    }

    await getPrisma().expense.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete expense.";
    return NextResponse.json({ error: message }, { status: message === "Unauthorized" ? 401 : 400 });
  }
}
