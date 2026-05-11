import { NextResponse } from "next/server";

import { requireUserId } from "@/lib/auth";
import { ensureDefaultCategories } from "@/lib/categories";
import { getPrisma } from "@/lib/prisma";
import { categorySchema } from "@/lib/validations";

export async function GET() {
  try {
    const userId = await requireUserId();
    await ensureDefaultCategories(userId);

    const categories = await getPrisma().category.findMany({
      where: { userId },
      orderBy: [{ isDefault: "desc" }, { name: "asc" }]
    });

    return NextResponse.json(categories);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(request: Request) {
  try {
    const userId = await requireUserId();
    const parsed = categorySchema.safeParse(await request.json());

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
    }

    const category = await getPrisma().category.create({
      data: {
        userId,
        name: parsed.data.name,
        color: parsed.data.color,
        isDefault: false
      }
    });

    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create category.";
    return NextResponse.json({ error: message }, { status: message === "Unauthorized" ? 401 : 400 });
  }
}
