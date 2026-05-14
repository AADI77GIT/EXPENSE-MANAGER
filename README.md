# My Expenses

A full-stack daily expense tracker built with Next.js 14 App Router, Tailwind CSS, shadcn/ui-style components, NextAuth.js, Prisma, PostgreSQL, and Recharts.

## Features

- Sign up and log in with email/password.
- Sign in or sign up with Google OAuth through NextAuth.js.
- Reset forgotten passwords through an emailed secure reset link.
- Add, edit, delete, filter, and export expenses.
- Create custom categories with color tags.
- Set monthly category budgets.
- See monthly totals, category budget progress, a category pie chart, a daily spending bar chart, and the last 10 transactions.

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Copy `.env.example` to `.env` and fill in the values:

```bash
cp .env.example .env
```

3. Create a Neon PostgreSQL database and set `DATABASE_URL`.

4. Generate Prisma Client and apply migrations:

```bash
npm run prisma:generate
npm run prisma:migrate
```

5. Start the app:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Environment Variables

- `DATABASE_URL`: PostgreSQL connection string from Neon.
- `NEXTAUTH_URL`: Local URL or production URL.
- `NEXTAUTH_SECRET`: A random secret. Generate one with `openssl rand -base64 32`.
- `GOOGLE_CLIENT_ID`: Google OAuth client ID.
- `GOOGLE_CLIENT_SECRET`: Google OAuth client secret.
- `RESEND_API_KEY`: Resend API key used to send password reset emails.
- `PASSWORD_RESET_FROM`: Sender address for password reset emails, for example `My Expenses <noreply@yourdomain.com>`.

## Vercel Deployment

1. Push the project to a Git repository.
2. Import the repo in Vercel.
3. Set the project root directory to `MY_EXPENSES` if this repository also contains other apps.
4. Add the environment variables listed above.
5. Set `NEXTAUTH_URL` to the production deployment URL.
6. Add `RESEND_API_KEY` and `PASSWORD_RESET_FROM` if you want forgot-password emails to work in production.
7. Run Prisma migrations against the Neon database before using the deployed app:

```bash
npm run prisma:deploy
```

The build script runs `prisma generate && next build`, so Prisma Client is generated on Vercel.

## Notes

- Money is stored as PostgreSQL decimal values through Prisma.
- Default categories are created per user on signup and sign-in.
- Each route and query uses the authenticated user ID, so users only see their own data.
- The public auth pages use the Synapse visual system with Aurora and MagicBento effects.

## Google sign-in / sign-up (local + Vercel)

1. In [Google Cloud Console](https://console.cloud.google.com/), create an OAuth **Web application** client.
2. Add **Authorized JavaScript origins**:
   - Local: `http://localhost:3000`
   - Production: `https://YOUR_VERCEL_DOMAIN` (no trailing slash).
3. Add **Authorized redirect URIs** (must match exactly):
   - Local: `http://localhost:3000/api/auth/callback/google`
   - Production: `https://YOUR_VERCEL_DOMAIN/api/auth/callback/google`
4. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env` locally and in the Vercel project **Environment Variables** (Production + Preview as needed). Redeploy after changing them.
5. Set `NEXTAUTH_URL` to your public site URL on Vercel (for example `https://YOUR_VERCEL_DOMAIN`). NextAuth is configured with `trustHost: true` for hosted deployments.
6. The **Sign up with Google** / **Continue with Google** buttons stay disabled until both Google variables are present; Prisma + NextAuth then create the user on first successful OAuth.

## Password reset email (Resend)

Reset mail sends only when `RESEND_API_KEY` is set.

- **Local without a key:** the API logs the reset URL to the server console and returns a **“Open local reset link”** shortcut on the forgot-password page (development only).
- **Production:** you must set `RESEND_API_KEY` in Vercel. If email still does not arrive:
  - Confirm the recipient inbox/spam.
  - Use `PASSWORD_RESET_FROM` that Resend allows: start with `My Expenses <onboarding@resend.dev>` for testing, or verify your own domain in Resend and send from that domain.
  - Check Vercel function logs for the JSON error returned by Resend (invalid API key, unverified domain, blocked recipient, etc.).

## Security checklist (implemented + recommended)

**Already in this codebase**

- Passwords hashed with bcrypt (cost 12) on register and reset.
- NextAuth JWT sessions; user id propagated on the session object.
- Zod validation on API payloads (expenses, budgets, auth flows).
- Forgot-password responses do not reveal whether an email exists.
- Forgot-password and registration routes use lightweight sliding-window **rate limits** (per IP / per email on forgot).
- HTTP security headers via `next.config.mjs` (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`).
- `trustHost: true` for NextAuth behind Vercel / reverse proxies.

**You should still do**

- Rotate any database credential that was ever committed to git or shared; keep secrets only in `.env` (gitignored) and Vercel env.
- Use a long random `NEXTAUTH_SECRET` (`openssl rand -base64 32`).
- In Google Cloud, restrict OAuth consent / test users until the app is verified if you publish broadly.
- Consider turning off `allowDangerousEmailAccountLinking` in `src/lib/auth.ts` if you do not need Google + email accounts with the same address merged.
- For stricter abuse protection at scale, replace in-memory rate limits with Redis/Upstash (serverless-friendly).

