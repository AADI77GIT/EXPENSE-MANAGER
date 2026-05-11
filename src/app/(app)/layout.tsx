import { redirect } from "next/navigation";

import { AppNav } from "@/components/app-nav";
import { SignOutButton } from "@/components/sign-out-button";
import { getCurrentUser } from "@/lib/auth";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto grid min-h-screen w-full max-w-7xl gap-6 px-4 py-4 lg:grid-cols-[240px_1fr] lg:py-6">
        <aside className="rounded-lg border border-border bg-card p-4 lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)]">
          <div className="mb-6 flex items-start justify-between gap-4 lg:block">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">My Expenses</p>
              <p className="mt-2 text-sm text-muted-foreground">{user.email}</p>
            </div>
            <div className="lg:mt-6">
              <SignOutButton />
            </div>
          </div>
          <AppNav />
        </aside>
        <section className="min-w-0">{children}</section>
      </div>
    </main>
  );
}
