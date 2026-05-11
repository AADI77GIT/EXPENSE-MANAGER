import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { INR_FORMATTER } from "@/lib/constants";
import { cn } from "@/lib/utils";

type BudgetRow = {
  id: string;
  name: string;
  color: string;
  spent: number;
  budget: number;
};

export function BudgetProgressList({ rows }: { rows: BudgetRow[] }) {
  const budgetedRows = rows.filter((row) => row.budget > 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Category budgets</CardTitle>
        <CardDescription>Orange warnings start at 80%. Red means the budget is over.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {budgetedRows.length ? (
          budgetedRows.map((row) => {
            const percent = Math.round((row.spent / row.budget) * 100);
            const state = percent >= 100 ? "over" : percent >= 80 ? "watch" : "ok";
            return (
              <div key={row.id} className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: row.color }} />
                    <span className="font-medium">{row.name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>
                      {INR_FORMATTER.format(row.spent)} / {INR_FORMATTER.format(row.budget)}
                    </span>
                    <Badge variant={state === "over" ? "destructive" : state === "watch" ? "default" : "secondary"}>{percent}%</Badge>
                  </div>
                </div>
                <Progress className={cn(state === "over" && "[&>div]:bg-destructive")} value={Math.min(percent, 100)} />
              </div>
            );
          })
        ) : (
          <p className="text-sm leading-6 text-muted-foreground">Set a monthly budget to see category progress here.</p>
        )}
      </CardContent>
    </Card>
  );
}
