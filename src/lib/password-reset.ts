import { createHash, randomBytes } from "crypto";

export function createPasswordResetToken() {
  const rawToken = randomBytes(32).toString("hex");
  return {
    rawToken,
    hashedToken: hashPasswordResetToken(rawToken)
  };
}

export function hashPasswordResetToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function getPasswordResetIdentifier(email: string) {
  return `password-reset:${email.toLowerCase()}`;
}

export function getPasswordResetUrl(email: string, token: string) {
  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
  const url = new URL("/reset-password", baseUrl);
  url.searchParams.set("email", email.toLowerCase());
  url.searchParams.set("token", token);
  return url.toString();
}

export async function sendPasswordResetEmail(email: string, resetUrl: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.PASSWORD_RESET_FROM || "My Expenses <onboarding@resend.dev>";

  if (!apiKey) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[password-reset] RESEND_API_KEY missing — link for ${email}: ${resetUrl}`);
    } else {
      console.warn("[password-reset] RESEND_API_KEY missing in production — email will not send.");
    }
    return { sent: false };
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from,
      to: email,
      subject: "Reset your My Expenses password",
      html: `
        <div style="font-family:Inter,Arial,sans-serif;background:#030303;color:#ffffff;padding:32px">
          <div style="max-width:560px;margin:0 auto;border:1px solid rgba(255,255,255,0.12);border-radius:20px;padding:28px;background:#0a0a0a">
            <p style="font-size:12px;letter-spacing:0.18em;text-transform:uppercase;color:#22d3ee;margin:0 0 16px">My Expenses</p>
            <h1 style="font-size:28px;line-height:1.1;margin:0 0 16px">Reset your password</h1>
            <p style="color:#c4c4c4;line-height:1.6;margin:0 0 24px">Use this secure link to create a new password. The link expires in 1 hour.</p>
            <a href="${resetUrl}" style="display:inline-block;background:#8B5CF6;color:#fff;text-decoration:none;border-radius:999px;padding:12px 20px;font-weight:700">Reset password</a>
            <p style="color:#737373;font-size:12px;line-height:1.6;margin:24px 0 0">If you did not request this, you can ignore this email.</p>
          </div>
        </div>
      `
    })
  });

  if (!response.ok) {
    let detail = "Could not send password reset email.";
    try {
      const errJson: unknown = await response.json();
      if (errJson && typeof errJson === "object" && "message" in errJson && typeof (errJson as { message: unknown }).message === "string") {
        detail = (errJson as { message: string }).message;
      }
    } catch {
      /* ignore JSON parse errors */
    }
    throw new Error(detail);
  }

  return { sent: true };
}
