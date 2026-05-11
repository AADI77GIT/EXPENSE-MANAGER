import { hash } from "bcryptjs";
import { NextResponse } from "next/server";

import { ensureDefaultCategories } from "@/lib/categories";
import { getPrisma } from "@/lib/prisma";
import { signupSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = signupSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const prisma = getPrisma();
  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    return NextResponse.json({ error: "An account already exists for this email." }, { status: 409 });
  }

  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email,
      password: await hash(parsed.data.password, 12)
    }
  });

  await ensureDefaultCategories(user.id);

  return NextResponse.json({ ok: true });
}
