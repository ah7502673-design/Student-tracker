import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { BudgetInput } from "@/lib/validations";
import { startOfMonthUTC, startOfNextMonthUTC, todayUTC } from "@/lib/server/date-utils";

/** Lists budgets with the current month's spend + progress, in a couple of queries total. */
export async function listBudgetsWithProgress(userId: string) {
  const now = todayUTC();
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth() + 1;
  const start = startOfMonthUTC(year, month);
  const end = startOfNextMonthUTC(year, month);

  const [budgets, spendRows] = await Promise.all([
    prisma.budget.findMany({
      where: { userId },
      include: { category: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.transaction.groupBy({
      by: ["categoryId"],
      where: { userId, type: "expense", date: { gte: start, lt: end } },
      _sum: { amount: true },
    }),
  ]);

  const spendMap = new Map(spendRows.map((r) => [r.categoryId, Number(r._sum.amount ?? 0)]));

  return budgets.map((b) => {
    const spent = spendMap.get(b.categoryId) ?? 0;
    const limit = Number(b.monthlyLimit);
    const percent = limit > 0 ? Math.min(999, (spent / limit) * 100) : 0;
    return {
      ...b,
      monthlyLimit: limit,
      spent,
      remaining: limit - spent,
      percent,
      isOverBudget: spent > limit,
    };
  });
}

export async function upsertBudget(userId: string, input: BudgetInput) {
  const category = await prisma.category.findFirst({
    where: { id: input.categoryId, userId },
  });
  if (!category) return null;

  return prisma.budget.upsert({
    where: { userId_categoryId: { userId, categoryId: input.categoryId } },
    create: {
      userId,
      categoryId: input.categoryId,
      monthlyLimit: new Prisma.Decimal(input.monthlyLimit),
    },
    update: { monthlyLimit: new Prisma.Decimal(input.monthlyLimit) },
    include: { category: true },
  });
}

export async function deleteBudget(userId: string, id: string) {
  const existing = await prisma.budget.findFirst({ where: { id, userId } });
  if (!existing) return null;
  return prisma.budget.delete({ where: { id } });
}
