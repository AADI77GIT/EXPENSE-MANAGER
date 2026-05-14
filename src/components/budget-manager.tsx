"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { INR_FORMATTER } from "@/lib/constants";
import { budgetSchema } from "@/lib/validations";

type Category = {
  id: string;
  name: string;
  color: string;
};

type Budget = {
  id: string;
  month: string;
  monthlyLimit: number;
  category: Category;
};

type Values = z.infer<typeof budgetSchema>;

const glassCard =
  "synapse-panel synapse-panel-lift rounded-3xl border border-white/5 bg-white/[0.02] text-white shadow-[0_0_40px_-24px_rgba(6,182,212,0.35)]";

const fieldSurface =
  "border-white/10 bg-white/[0.04] text-white placeholder:text-neutral-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] focus-visible:ring-cyan-300/70";

export function BudgetManager({ categories, budgets, month }: { categories: Category[]; budgets: Budget[]; month: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(budgetSchema),
    defaultValues: {
      categoryId: categories[0]?.id || "",
      monthlyLimit: 0,
      month
    }
  });

  async function onSubmit(values: Values) {
    setError(null);
    const response = await fetch("/api/budgets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values)
    });

    if (!response.ok) {
      setError("Could not save this budget.");
      return;
    }

    form.reset({ categoryId: categories[0]?.id || "", monthlyLimit: 0, month: values.month });
    router.refresh();
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
      <Card className={glassCard}>
        <CardHeader>
          <CardTitle className="font-serif text-2xl tracking-[-0.02em] text-white">Set monthly budget</CardTitle>
          <CardDescription className="text-neutral-400">Saving the same category and month updates the existing budget.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-400" htmlFor="month">
                Month
              </Label>
              <Input className={fieldSurface} id="month" type="month" {...form.register("month")} />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-400" htmlFor="categoryId">
                Category
              </Label>
              <select
                id="categoryId"
                className="h-10 w-full rounded-md border border-white/10 bg-white/[0.04] px-3 text-sm text-white"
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
              <Label className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-400" htmlFor="monthlyLimit">
                Monthly limit
              </Label>
              <Input className={fieldSurface} id="monthlyLimit" min="0" step="0.01" type="number" {...form.register("monthlyLimit")} />
              {form.formState.errors.monthlyLimit ? (
                <p className="text-sm text-destructive">{form.formState.errors.monthlyLimit.message}</p>
              ) : null}
            </div>
            {error ? <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{error}</p> : null}
            <Button className="rounded-full bg-white px-6 text-black hover:bg-white/90" type="submit">
              Save budget
            </Button>
          </form>
        </CardContent>
      </Card>
      <Card className={glassCard}>
        <CardHeader>
          <CardTitle className="font-serif text-2xl tracking-[-0.02em] text-white">Budgets for {month}</CardTitle>
          <CardDescription className="text-neutral-400">Only categories with a saved amount appear here.</CardDescription>
        </CardHeader>
        <CardContent>
          {budgets.length ? (
            <div className="divide-y divide-white/5">
              {budgets.map((budget) => (
                <div key={budget.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-sm shadow-[0_0_12px_rgba(255,255,255,0.35)]" style={{ backgroundColor: budget.category.color }} />
                    <span className="font-medium text-white">{budget.category.name}</span>
                  </div>
                  <span className="font-mono text-cyan-100">{INR_FORMATTER.format(budget.monthlyLimit)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm leading-6 text-neutral-400">No budgets set for this month.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
