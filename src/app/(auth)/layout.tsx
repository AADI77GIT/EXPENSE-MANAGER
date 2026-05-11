export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-background void-grid">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl items-center justify-center px-4 py-10">
        <div className="grid w-full overflow-hidden rounded-lg border border-border bg-card lg:grid-cols-[0.9fr_1.1fr]">
          <section className="border-b border-border bg-secondary/40 p-6 lg:border-b-0 lg:border-r lg:p-10">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">My Expenses</p>
            <h1 className="mt-4 max-w-md text-3xl font-semibold leading-tight text-foreground md:text-5xl">
              Daily spending, budgets, and exports in one place.
            </h1>
            <p className="mt-5 max-w-md text-base leading-7 text-muted-foreground">
              Add expenses, set category budgets, see where the month stands, and export the rows you filtered.
            </p>
            <div className="mt-8 grid gap-3 text-sm text-muted-foreground">
              <div className="rounded-md border border-border bg-background p-4">
                <span className="font-mono text-primary">7</span> default categories included
              </div>
              <div className="rounded-md border border-border bg-background p-4">
                <span className="font-mono text-primary">80%</span> and over-budget alerts
              </div>
              <div className="rounded-md border border-border bg-background p-4">
                CSV export uses your active filters
              </div>
            </div>
          </section>
          <section className="p-6 lg:p-10">{children}</section>
        </div>
      </div>
    </main>
  );
}
