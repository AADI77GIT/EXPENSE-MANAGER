"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Download, Pencil, Trash2, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { INR_FORMATTER } from "@/lib/constants";
import { expenseSchema } from "@/lib/validations";

type Category = {
  id: string;
  name: string;
  color: string;
};

type Expense = {
  id: string;
  title: string;
  amount: number;
  date: string;
  notes: string | null;
  categoryId: string;
  category: Category;
};

type ExpenseFormValues = z.infer<typeof expenseSchema>;

export function ExpenseManager({ expenses, categories }: { expenses: Expense[]; categories: Category[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [editing, setEditing] = useState<Expense | null>(null);
  const [error, setError] = useState<string | null>(null);

  const defaultCategoryId = categories[0]?.id || "";
  const form = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      title: "",
      amount: 0,
      date: new Date().toISOString().slice(0, 10),
      categoryId: defaultCategoryId,
      notes: ""
    }
  });

  const exportHref = useMemo(() => {
    const query = searchParams.toString();
    return query ? `/api/export?${query}` : "/api/export";
  }, [searchParams]);

  function startEdit(expense: Expense) {
    setEditing(expense);
    form.reset({
      title: expense.title,
      amount: expense.amount,
      date: expense.date.slice(0, 10),
      categoryId: expense.categoryId,
      notes: expense.notes || ""
    });
  }

  function clearEdit() {
    setEditing(null);
    form.reset({
      title: "",
      amount: 0,
      date: new Date().toISOString().slice(0, 10),
      categoryId: defaultCategoryId,
      notes: ""
    });
  }

  async function onSubmit(values: ExpenseFormValues) {
    setError(null);
    const response = await fetch(editing ? `/api/expenses/${editing.id}` : "/api/expenses", {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values)
    });

    if (!response.ok) {
      setError("Could not save this expense.");
      return;
    }

    clearEdit();
    router.refresh();
  }

  async function removeExpense(expenseId: string) {
    const response = await fetch(`/api/expenses/${expenseId}`, { method: "DELETE" });
    if (!response.ok) {
      setError("Could not delete this expense.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[390px_1fr]">
      <Card>
        <CardHeader>
          <CardTitle>{editing ? "Edit expense" : "Add expense"}</CardTitle>
          <CardDescription>Use real labels so reports stay useful later.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" {...form.register("title")} />
              {form.formState.errors.title ? <p className="text-sm text-destructive">{form.formState.errors.title.message}</p> : null}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount</Label>
                <Input id="amount" min="0" step="0.01" type="number" {...form.register("amount")} />
                {form.formState.errors.amount ? <p className="text-sm text-destructive">{form.formState.errors.amount.message}</p> : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input id="date" type="date" {...form.register("date")} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="categoryId">Category</Label>
              <select
                id="categoryId"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                {...form.register("categoryId")}
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" {...form.register("notes")} />
            </div>
            {error ? <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{error}</p> : null}
            <div className="flex gap-2">
              <Button type="submit">{editing ? "Save changes" : "Add expense"}</Button>
              {editing ? (
                <Button type="button" variant="outline" onClick={clearEdit}>
                  <X className="mr-2 h-4 w-4" />
                  Cancel
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <CardTitle>Expenses</CardTitle>
            <CardDescription>Filter, edit, delete, or export rows.</CardDescription>
          </div>
          <Button asChild variant="outline">
            <a href={exportHref}>
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </a>
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <form className="grid gap-3 rounded-lg border border-border bg-background p-3 md:grid-cols-3 xl:grid-cols-6">
            <Input name="startDate" type="date" defaultValue={searchParams.get("startDate") || ""} aria-label="Start date" />
            <Input name="endDate" type="date" defaultValue={searchParams.get("endDate") || ""} aria-label="End date" />
            <select
              name="categoryId"
              defaultValue={searchParams.get("categoryId") || ""}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              aria-label="Category"
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <Input name="minAmount" min="0" step="0.01" type="number" placeholder="Min amount" defaultValue={searchParams.get("minAmount") || ""} />
            <Input name="maxAmount" min="0" step="0.01" type="number" placeholder="Max amount" defaultValue={searchParams.get("maxAmount") || ""} />
            <Button type="submit" variant="secondary">
              Apply
            </Button>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="text-left text-muted-foreground">
                <tr className="border-b border-border">
                  <th className="py-3 font-medium">Date</th>
                  <th className="py-3 font-medium">Title</th>
                  <th className="py-3 font-medium">Category</th>
                  <th className="py-3 text-right font-medium">Amount</th>
                  <th className="py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {expenses.length ? (
                  expenses.map((expense) => (
                    <tr key={expense.id} className="border-b border-border">
                      <td className="py-3 text-muted-foreground">{new Date(expense.date).toLocaleDateString("en-IN")}</td>
                      <td className="max-w-[220px] truncate py-3 font-medium">{expense.title}</td>
                      <td className="py-3">
                        <span className="inline-flex items-center gap-2">
                          <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: expense.category.color }} />
                          {expense.category.name}
                        </span>
                      </td>
                      <td className="py-3 text-right font-mono">{INR_FORMATTER.format(expense.amount)}</td>
                      <td className="py-3">
                        <div className="flex justify-end gap-2">
                          <Button size="icon" type="button" variant="ghost" onClick={() => startEdit(expense)} aria-label={`Edit ${expense.title}`}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button size="icon" type="button" variant="ghost" onClick={() => removeExpense(expense.id)} aria-label={`Delete ${expense.title}`}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="py-8 text-center text-muted-foreground" colSpan={5}>
                      No expenses match these filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
