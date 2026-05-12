import { addHours } from "date-fns";
import { NextResponse } from "next/server";

import { getPrisma } from "@/lib/prisma";
import {
  createPasswordResetToken,
  getPasswordResetIdentifier,
  getPasswordResetUrl,
  sendPasswordResetEmail
} from "@/lib/password-reset";
import { forgotPasswordSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const parsed = forgotPasswordSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const prisma = getPrisma();
  const user = await prisma.user.findUnique({ where: { email } });

  // Always return the same message so account existence is not leaked.
  const genericResponse = { ok: true, message: "If an account exists, a reset link has been sent." };

  if (!user) {
    return NextResponse.json(genericResponse);
  }

  const { rawToken, hashedToken } = createPasswordResetToken();
  const identifier = getPasswordResetIdentifier(email);
  const resetUrl = getPasswordResetUrl(email, rawToken);

  await prisma.verificationToken.deleteMany({ where: { identifier } });
  await prisma.verificationToken.create({
    data: {
      identifier,
      token: hashedToken,
      expires: addHours(new Date(), 1)
    }
  });

  try {
    const delivery = await sendPasswordResetEmail(email, resetUrl);
    return NextResponse.json({
      ...genericResponse,
      resetUrl: delivery.sent || process.env.NODE_ENV === "production" ? undefined : resetUrl
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not send reset email.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
