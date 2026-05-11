import { NextResponse } from "next/server";

import { requireUserId } from "@/lib/auth";
import { ensureDefaultCategories } from "@/lib/categories";
import { getDashboardData } from "@/lib/expense-queries";

export async function GET() {
  try {
    const userId = await requireUserId();
    await ensureDefaultCategories(userId);
    return NextResponse.json(await getDashboardData(userId));
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
