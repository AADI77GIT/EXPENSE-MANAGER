import { getPrisma } from "@/lib/prisma";
import { DEFAULT_CATEGORIES } from "@/lib/constants";

export async function ensureDefaultCategories(userId: string) {
  const prisma = getPrisma();

  await prisma.category.createMany({
    data: DEFAULT_CATEGORIES.map((category) => ({
      userId,
      name: category.name,
      color: category.color,
      isDefault: true
    })),
    skipDuplicates: true
  });
}
