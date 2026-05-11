import { redirect } from "next/navigation";

import { BudgetProgressList } from "@/components/budget-progress-list";
import { DashboardCharts } from "@/components/dashboard-charts";
import { RecentTransactions } from "@/components/recent-transactions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ensureDefaultCategories } from "@/lib/categories";
import { INR_FORMATTER } from "@/lib/constants";
import { getCurrentUser } from "@/lib/auth";
import { getDashboardData } from "@/lib/expense-queries";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  await ensureDefaultCategories(user.id);
  const data = await getDashboardData(user.id);

  return (
    <div className="space-y-5">
      <header>
        <p className="text-sm font-medium text-primary">{data.month}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-normal">Dashboard</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">This month’s expenses, budgets, and recent activity.</p>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Total spent</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-mono text-3xl font-semibold">{INR_FORMATTER.format(data.totalSpent)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total budget</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-mono text-3xl font-semibold">{INR_FORMATTER.format(data.totalBudget)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Remaining</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-mono text-3xl font-semibold">{INR_FORMATTER.format(data.totalBudget - data.totalSpent)}</p>
          </CardContent>
        </Card>
      </div>

      <DashboardCharts categories={data.byCategory} dailySpending={data.dailySpending} />
      <div className="grid gap-4 xl:grid-cols-[1fr_0.9fr]">
        <BudgetProgressList rows={data.byCategory} />
        <RecentTransactions transactions={data.recentTransactions} />
      </div>
    </div>
  );
}
