import { addHours } from "date-fns";
import { NextResponse } from "next/server";

import { getPrisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import {
  createPasswordResetToken,
  getPasswordResetIdentifier,
  getPasswordResetUrl,
  sendPasswordResetEmail
} from "@/lib/password-reset";
import { getClientIp } from "@/lib/request-ip";
import { forgotPasswordSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const ipLimit = rateLimit(`forgot:ip:${ip}`, 12, 60 * 60 * 1000);
  if (!ipLimit.ok) {
    return NextResponse.json(
      { error: "Too many reset attempts from this network. Please try again later." },
      { status: 429, headers: { "Retry-After": String(Math.ceil(ipLimit.retryAfterMs / 1000)) } }
    );
  }

  const parsed = forgotPasswordSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const emailLimit = rateLimit(`forgot:email:${email}`, 4, 60 * 60 * 1000);
  if (!emailLimit.ok) {
    return NextResponse.json(
      { error: "Too many reset attempts for this email. Please try again later." },
      { status: 429, headers: { "Retry-After": String(Math.ceil(emailLimit.retryAfterMs / 1000)) } }
    );
  }

  const prisma = getPrisma();
  const user = await prisma.user.findUnique({ where: { email } });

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
    const includeDevLink = process.env.NODE_ENV !== "production" && !delivery.sent;

    return NextResponse.json({
      ...genericResponse,
      resetUrl: includeDevLink ? resetUrl : undefined
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not send reset email.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
