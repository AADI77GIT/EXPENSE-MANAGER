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

const glassCard =
  "synapse-panel synapse-panel-lift rounded-3xl border border-white/5 bg-white/[0.02] text-white shadow-[0_0_40px_-24px_rgba(139,92,246,0.35)]";

const fieldSurface =
  "border-white/10 bg-white/[0.04] text-white placeholder:text-neutral-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] focus-visible:ring-cyan-300/70";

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
    <div className="grid gap-5 xl:grid-cols-[390px_1fr]">
      <Card className={glassCard}>
        <CardHeader>
          <CardTitle className="font-serif text-2xl tracking-[-0.02em] text-white">{editing ? "Edit expense" : "Add expense"}</CardTitle>
          <CardDescription className="text-neutral-400">Use real labels so reports stay useful later.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-400" htmlFor="title">
                Title
              </Label>
              <Input className={fieldSurface} id="title" {...form.register("title")} />
              {form.formState.errors.title ? <p className="text-sm text-destructive">{form.formState.errors.title.message}</p> : null}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-400" htmlFor="amount">
                  Amount
                </Label>
                <Input className={fieldSurface} id="amount" min="0" step="0.01" type="number" {...form.register("amount")} />
                {form.formState.errors.amount ? <p className="text-sm text-destructive">{form.formState.errors.amount.message}</p> : null}
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-400" htmlFor="date">
                  Date
                </Label>
                <Input className={fieldSurface} id="date" type="date" {...form.register("date")} />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-400" htmlFor="categoryId">
                Category
              </Label>
              <select
                id="categoryId"
                className="flex h-10 w-full rounded-md border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/70"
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
              <Label className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-400" htmlFor="notes">
                Notes
              </Label>
              <Textarea className={fieldSurface} id="notes" {...form.register("notes")} />
            </div>
            {error ? <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{error}</p> : null}
            <div className="flex gap-2">
              <Button className="rounded-full bg-white px-6 text-black hover:bg-white/90" type="submit">
                {editing ? "Save changes" : "Add expense"}
              </Button>
              {editing ? (
                <Button className="rounded-full border-white/15 text-white hover:bg-white/5" type="button" variant="outline" onClick={clearEdit}>
                  <X className="mr-2 h-4 w-4" />
                  Cancel
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className={glassCard}>
        <CardHeader className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <CardTitle className="font-serif text-2xl tracking-[-0.02em] text-white">Expenses</CardTitle>
            <CardDescription className="text-neutral-400">Filter, edit, delete, or export rows.</CardDescription>
          </div>
          <Button asChild className="rounded-full border-white/15 text-white hover:bg-white/5" variant="outline">
            <a href={exportHref}>
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </a>
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <form
            action="/expenses"
            className="grid gap-3 rounded-2xl border border-white/10 bg-black/30 p-4 backdrop-blur-md md:grid-cols-3 xl:grid-cols-6"
            method="get"
          >
            <Input
              className={fieldSurface}
              name="startDate"
              type="date"
              defaultValue={searchParams.get("startDate") || ""}
              aria-label="Start date"
            />
            <Input className={fieldSurface} name="endDate" type="date" defaultValue={searchParams.get("endDate") || ""} aria-label="End date" />
            <select
              name="categoryId"
              defaultValue={searchParams.get("categoryId") || ""}
              className="h-10 rounded-md border border-white/10 bg-white/[0.04] px-3 text-sm text-white"
              aria-label="Category"
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <Input
              className={fieldSurface}
              name="minAmount"
              min="0"
              step="0.01"
              type="number"
              placeholder="Min amount"
              defaultValue={searchParams.get("minAmount") || ""}
            />
            <Input
              className={fieldSurface}
              name="maxAmount"
              min="0"
              step="0.01"
              type="number"
              placeholder="Max amount"
              defaultValue={searchParams.get("maxAmount") || ""}
            />
            <Button className="rounded-full bg-violet-500 text-white hover:bg-violet-400" type="submit" variant="secondary">
              Apply
            </Button>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="text-left text-neutral-500">
                <tr className="border-b border-white/10">
                  <th className="py-3 font-medium uppercase tracking-[0.16em]">Date</th>
                  <th className="py-3 font-medium uppercase tracking-[0.16em]">Title</th>
                  <th className="py-3 font-medium uppercase tracking-[0.16em]">Category</th>
                  <th className="py-3 text-right font-medium uppercase tracking-[0.16em]">Amount</th>
                  <th className="py-3 text-right font-medium uppercase tracking-[0.16em]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {expenses.length ? (
                  expenses.map((expense) => (
                    <tr key={expense.id} className="border-b border-white/5 transition-colors duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-white/[0.03]">
                      <td className="py-3 text-neutral-400">{new Date(expense.date).toLocaleDateString("en-IN")}</td>
                      <td className="max-w-[220px] truncate py-3 font-medium text-white">{expense.title}</td>
                      <td className="py-3">
                        <span className="inline-flex items-center gap-2">
                          <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: expense.category.color }} />
                          {expense.category.name}
                        </span>
                      </td>
                      <td className="py-3 text-right font-mono text-cyan-100">{INR_FORMATTER.format(expense.amount)}</td>
                      <td className="py-3">
                        <div className="flex justify-end gap-2">
                          <Button
                            className="text-white hover:bg-white/10"
                            size="icon"
                            type="button"
                            variant="ghost"
                            onClick={() => startEdit(expense)}
                            aria-label={`Edit ${expense.title}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            className="text-white hover:bg-white/10"
                            size="icon"
                            type="button"
                            variant="ghost"
                            onClick={() => removeExpense(expense.id)}
                            aria-label={`Delete ${expense.title}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="py-8 text-center text-neutral-400" colSpan={5}>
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
