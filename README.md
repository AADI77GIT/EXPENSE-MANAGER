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


