import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { INR_FORMATTER } from "@/lib/constants";

type Transaction = {
  id: string;
  title: string;
  amount: number;
  date: string;
  category: {
    name: string;
    color: string;
  };
};

export function RecentTransactions({ transactions }: { transactions: Transaction[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent transactions</CardTitle>
        <CardDescription>Last 10 expenses.</CardDescription>
      </CardHeader>
      <CardContent>
        {transactions.length ? (
          <div className="divide-y divide-border">
            {transactions.map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="truncate font-medium">{transaction.title}</p>
                  <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                    <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: transaction.category.color }} />
                    <span>{transaction.category.name}</span>
                    <span>{new Date(transaction.date).toLocaleDateString("en-IN")}</span>
                  </div>
                </div>
                <p className="font-mono text-sm font-medium">{INR_FORMATTER.format(transaction.amount)}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm leading-6 text-muted-foreground">No expenses yet. Add one to start the list.</p>
        )}
      </CardContent>
    </Card>
  );
}
