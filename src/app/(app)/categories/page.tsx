import { redirect } from "next/navigation";

import { CategoryManager } from "@/components/category-manager";
import { ensureDefaultCategories } from "@/lib/categories";
import { getCurrentUser } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";

export default async function CategoriesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  await ensureDefaultCategories(user.id);
  const categories = await getPrisma().category.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: "desc" }, { name: "asc" }]
  });

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-semibold tracking-normal">Categories</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Create custom categories with a color tag.</p>
      </header>
      <CategoryManager categories={categories} />
    </div>
  );
}
