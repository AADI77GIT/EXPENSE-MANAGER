import { hash } from "bcryptjs";
import { NextResponse } from "next/server";

import { getPasswordResetIdentifier, hashPasswordResetToken } from "@/lib/password-reset";
import { getPrisma } from "@/lib/prisma";
import { resetPasswordSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const parsed = resetPasswordSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const identifier = getPasswordResetIdentifier(email);
  const hashedToken = hashPasswordResetToken(parsed.data.token);
  const prisma = getPrisma();

  const verificationToken = await prisma.verificationToken.findUnique({
    where: {
      identifier_token: {
        identifier,
        token: hashedToken
      }
    }
  });

  if (!verificationToken || verificationToken.expires < new Date()) {
    if (verificationToken) {
      await prisma.verificationToken.delete({
        where: {
          identifier_token: {
            identifier,
            token: hashedToken
          }
        }
      });
    }
    return NextResponse.json({ error: "This reset link is invalid or expired." }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return NextResponse.json({ error: "This reset link is invalid or expired." }, { status: 400 });
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { password: await hash(parsed.data.password, 12) }
    }),
    prisma.verificationToken.delete({
      where: {
        identifier_token: {
          identifier,
          token: hashedToken
        }
      }
    })
  ]);

  return NextResponse.json({ ok: true });
}
