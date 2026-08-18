import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { TransactionInput, TransactionQuery } from "@/lib/validations";
import { parseDateOnly } from "@/lib/server/date-utils";

export async function listTransactions(userId: string, query: TransactionQuery) {
  const { page, pageSize, type, categoryId, from, to, search, sort } = query;

  const where: Prisma.TransactionWhereInput = {
    userId,
    ...(type ? { type } : {}),
    ...(categoryId ? { categoryId } : {}),
    ...(from || to
      ? {
          date: {
            ...(from ? { gte: parseDateOnly(from) } : {}),
            ...(to ? { lte: parseDateOnly(to) } : {}),
          },
        }
      : {}),
    ...(search ? { note: { contains: search, mode: "insensitive" } } : {}),
  };

  const orderBy: Prisma.TransactionOrderByWithRelationInput[] = (() => {
    switch (sort) {
      case "date_asc":
        return [{ date: "asc" }, { createdAt: "asc" }];
      case "amount_desc":
        return [{ amount: "desc" }];
      case "amount_asc":
        return [{ amount: "asc" }];
      default:
        return [{ date: "desc" }, { createdAt: "desc" }];
    }
  })();

  const [items, total] = await prisma.$transaction([
    prisma.transaction.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { category: true },
    }),
    prisma.transaction.count({ where }),
  ]);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function listTransactionsForDate(userId: string, date: string) {
  return prisma.transaction.findMany({
    where: { userId, date: parseDateOnly(date) },
    orderBy: [{ createdAt: "desc" }],
    include: { category: true },
  });
}

export async function getTransaction(userId: string, id: string) {
  return prisma.transaction.findFirst({
    where: { id, userId },
    include: { category: true },
  });
}

export async function createTransaction(userId: string, input: TransactionInput) {
  return prisma.transaction.create({
    data: {
      userId,
      categoryId: input.categoryId ?? null,
      amount: new Prisma.Decimal(input.amount),
      type: input.type,
      note: input.note ?? null,
      date: parseDateOnly(input.date),
      isRecurring: input.isRecurring ?? false,
      recurrenceFreq: input.isRecurring ? input.recurrenceFreq ?? null : null,
      recurrenceEndDate: input.recurrenceEndDate
        ? parseDateOnly(input.recurrenceEndDate)
        : null,
    },
    include: { category: true },
  });
}

export async function updateTransaction(
  userId: string,
  id: string,
  input: Partial<TransactionInput>
) {
  const existing = await prisma.transaction.findFirst({ where: { id, userId } });
  if (!existing) return null;

  return prisma.transaction.update({
    where: { id },
    data: {
      ...(input.categoryId !== undefined ? { categoryId: input.categoryId } : {}),
      ...(input.amount !== undefined ? { amount: new Prisma.Decimal(input.amount) } : {}),
      ...(input.type !== undefined ? { type: input.type } : {}),
      ...(input.note !== undefined ? { note: input.note } : {}),
      ...(input.date !== undefined ? { date: parseDateOnly(input.date) } : {}),
      ...(input.isRecurring !== undefined ? { isRecurring: input.isRecurring } : {}),
      ...(input.recurrenceFreq !== undefined
        ? { recurrenceFreq: input.recurrenceFreq }
        : {}),
      ...(input.recurrenceEndDate !== undefined
        ? {
            recurrenceEndDate: input.recurrenceEndDate
              ? parseDateOnly(input.recurrenceEndDate)
              : null,
          }
        : {}),
    },
    include: { category: true },
  });
}

export async function deleteTransaction(userId: string, id: string) {
  const existing = await prisma.transaction.findFirst({ where: { id, userId } });
  if (!existing) return null;
  return prisma.transaction.delete({ where: { id } });
}
