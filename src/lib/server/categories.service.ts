import { prisma } from "@/lib/prisma";
import type { CategoryInput } from "@/lib/validations";
import {
  DEFAULT_EXPENSE_CATEGORIES,
  DEFAULT_INCOME_CATEGORIES,
} from "@/lib/category-meta";

export async function listCategories(userId: string, type?: "income" | "expense") {
  return prisma.category.findMany({
    where: { userId, ...(type ? { type } : {}) },
    orderBy: { name: "asc" },
  });
}

export async function createCategory(userId: string, input: CategoryInput) {
  return prisma.category.create({
    data: { userId, ...input },
  });
}

export async function updateCategory(
  userId: string,
  id: string,
  input: Partial<CategoryInput>
) {
  const category = await prisma.category.findFirst({ where: { id, userId } });
  if (!category) return null;
  return prisma.category.update({ where: { id }, data: input });
}

export async function deleteCategory(userId: string, id: string) {
  const category = await prisma.category.findFirst({ where: { id, userId } });
  if (!category) return null;
  // Transactions/budgets referencing this category are handled by the
  // Prisma schema's onDelete rules (SetNull for transactions, Cascade for budgets).
  return prisma.category.delete({ where: { id } });
}

/** Seeds a starter set of categories for a brand-new user. Safe to call multiple times. */
export async function ensureDefaultCategories(userId: string) {
  const count = await prisma.category.count({ where: { userId } });
  if (count > 0) return;

  await prisma.$transaction([
    prisma.category.createMany({
      data: DEFAULT_INCOME_CATEGORIES.map((c) => ({
        userId,
        type: "income" as const,
        name: c.name,
        icon: c.icon,
        color: c.color,
      })),
      skipDuplicates: true,
    }),
    prisma.category.createMany({
      data: DEFAULT_EXPENSE_CATEGORIES.map((c) => ({
        userId,
        type: "expense" as const,
        name: c.name,
        icon: c.icon,
        color: c.color,
      })),
      skipDuplicates: true,
    }),
  ]);
}
