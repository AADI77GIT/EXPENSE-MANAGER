"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { categorySchema } from "@/lib/validations";

type Category = {
  id: string;
  name: string;
  color: string;
  isDefault: boolean;
};

type Values = z.infer<typeof categorySchema>;

export function CategoryManager({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      color: "#F7931A"
    }
  });
  const selectedColor = form.watch("color");

  async function onSubmit(values: Values) {
    setError(null);
    const response = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values)
    });

    if (!response.ok) {
      setError("Could not create this category. Names must be unique.");
      return;
    }

    form.reset({ name: "", color: "#F7931A" });
    router.refresh();
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
      <Card>
        <CardHeader>
          <CardTitle>Add category</CardTitle>
          <CardDescription>Use a short name and a color that is easy to scan.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" {...form.register("name")} />
              {form.formState.errors.name ? <p className="text-sm text-destructive">{form.formState.errors.name.message}</p> : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="color">Color</Label>
              <div className="flex gap-2">
                <Input
                  id="color"
                  className="max-w-28 p-1"
                  type="color"
                  value={selectedColor}
                  onChange={(event) => form.setValue("color", event.target.value, { shouldValidate: true })}
                />
                <Input aria-label="Hex color" {...form.register("color")} />
              </div>
              {form.formState.errors.color ? <p className="text-sm text-destructive">{form.formState.errors.color.message}</p> : null}
            </div>
            {error ? <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{error}</p> : null}
            <Button type="submit">Create category</Button>
          </form>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Categories</CardTitle>
          <CardDescription>Default and custom categories are both available for expenses and budgets.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {categories.map((category) => (
              <div key={category.id} className="flex items-center justify-between gap-3 rounded-md border border-border bg-background p-3">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="h-4 w-4 rounded-sm" style={{ backgroundColor: category.color }} />
                  <span className="truncate font-medium">{category.name}</span>
                </div>
                <Badge variant={category.isDefault ? "secondary" : "default"}>{category.isDefault ? "Default" : "Custom"}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
