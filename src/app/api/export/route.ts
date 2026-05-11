import { NextResponse } from "next/server";

import { requireUserId } from "@/lib/auth";
import { buildExpenseWhere, decimalToNumber } from "@/lib/expense-queries";
import { getPrisma } from "@/lib/prisma";

function csvEscape(value: string | number | null) {
  const text = value === null ? "" : String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

export async function GET(request: Request) {
  try {
    const userId = await requireUserId();
    const url = new URL(request.url);
    const expenses = await getPrisma().expense.findMany({
      where: buildExpenseWhere(userId, url),
      include: { category: true },
      orderBy: { date: "desc" }
    });

    const rows = [
      ["date", "title", "category", "amount", "notes"],
      ...expenses.map((expense) => [
        expense.date.toISOString().slice(0, 10),
        expense.title,
        expense.category.name,
        decimalToNumber(expense.amount),
        expense.notes
      ])
    ];

    const csv = rows.map((row) => row.map(csvEscape).join(",")).join("\n");

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": "attachment; filename=expenses.csv"
      }
    });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
