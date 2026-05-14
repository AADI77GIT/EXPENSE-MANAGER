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

const panelCard =
  "synapse-panel rounded-3xl border-white/5 bg-white/[0.02] text-white shadow-[0_0_36px_-22px_rgba(139,92,246,0.35)]";

export function RecentTransactions({ transactions }: { transactions: Transaction[] }) {
  return (
    <Card className={panelCard}>
      <CardHeader>
        <CardTitle className="font-serif text-2xl tracking-[-0.02em] text-white">Recent transactions</CardTitle>
        <CardDescription className="text-neutral-400">Last 10 expenses.</CardDescription>
      </CardHeader>
      <CardContent>
        {transactions.length ? (
          <div className="divide-y divide-white/5">
            {transactions.map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="truncate font-medium text-white">{transaction.title}</p>
                  <div className="mt-1 flex items-center gap-2 text-sm text-neutral-400">
                    <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: transaction.category.color }} />
                    <span>{transaction.category.name}</span>
                    <span>{new Date(transaction.date).toLocaleDateString("en-IN")}</span>
                  </div>
                </div>
                <p className="font-mono text-sm font-semibold text-cyan-100">{INR_FORMATTER.format(transaction.amount)}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm leading-6 text-neutral-400">No expenses yet. Add one to start the list.</p>
        )}
      </CardContent>
    </Card>
  );
}
