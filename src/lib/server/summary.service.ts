import { prisma } from "@/lib/prisma";
import {
  addDaysUTC,
  addMonthsUTC,
  formatDateOnly,
  monthKey,
  startOfMonthUTC,
  startOfNextMonthUTC,
  todayUTC,
} from "@/lib/server/date-utils";

function sumByType(rows: { type: string; _sum: { amount: unknown } }[]) {
  let income = 0;
  let expense = 0;
  for (const r of rows) {
    const amt = Number(r._sum.amount ?? 0);
    if (r.type === "income") income += amt;
    else if (r.type === "expense") expense += amt;
  }
  return { income, expense, balance: income - expense };
}

/** Current month income/expense/balance totals — one groupBy query. */
export async function getMonthSummary(userId: string, year: number, month1to12: number) {
  const start = startOfMonthUTC(year, month1to12);
  const end = startOfNextMonthUTC(year, month1to12);

  const grouped = await prisma.transaction.groupBy({
    by: ["type"],
    where: { userId, date: { gte: start, lt: end } },
    _sum: { amount: true },
  });

  return sumByType(grouped);
}

/** Daily income/expense totals for the last `days` days — one groupBy query. */
export async function getTrend(userId: string, days = 30) {
  const end = addDaysUTC(todayUTC(), 1); // exclusive upper bound (tomorrow)
  const start = addDaysUTC(todayUTC(), -(days - 1));

  const grouped = await prisma.transaction.groupBy({
    by: ["date", "type"],
    where: { userId, date: { gte: start, lt: end } },
    _sum: { amount: true },
  });

  const byDate = new Map<string, { date: string; income: number; expense: number }>();
  for (let i = 0; i < days; i++) {
    const d = formatDateOnly(addDaysUTC(start, i));
    byDate.set(d, { date: d, income: 0, expense: 0 });
  }
  for (const row of grouped) {
    const key = formatDateOnly(new Date(row.date));
    const entry = byDate.get(key);
    if (!entry) continue;
    const amt = Number(row._sum.amount ?? 0);
    if (row.type === "income") entry.income += amt;
    else entry.expense += amt;
  }

  return Array.from(byDate.values());
}

export async function getRecentTransactions(userId: string, limit = 8) {
  return prisma.transaction.findMany({
    where: { userId },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    take: limit,
    include: { category: true },
  });
}

/**
 * One query for the whole month view: groups by (date, type) and returns a
 * per-day map of {income, expense, net, count}. This is what powers the
 * Pro Calendar's activity dots without issuing a query per day.
 */
export async function getCalendarMonth(userId: string, year: number, month1to12: number) {
  const start = startOfMonthUTC(year, month1to12);
  const end = startOfNextMonthUTC(year, month1to12);

  const grouped = await prisma.transaction.groupBy({
    by: ["date", "type"],
    where: { userId, date: { gte: start, lt: end } },
    _sum: { amount: true },
    _count: { _all: true },
  });

  const byDate = new Map<
    string,
    { date: string; income: number; expense: number; net: number; count: number }
  >();

  for (const row of grouped) {
    const key = formatDateOnly(new Date(row.date));
    const entry = byDate.get(key) ?? { date: key, income: 0, expense: 0, net: 0, count: 0 };
    const amt = Number(row._sum.amount ?? 0);
    if (row.type === "income") entry.income += amt;
    else entry.expense += amt;
    entry.count += row._count._all;
    entry.net = entry.income - entry.expense;
    byDate.set(key, entry);
  }

  return Object.fromEntries(byDate);
}

/** Pie chart data: spend by category for the given month — one query + in-memory join. */
export async function getCategoryBreakdown(
  userId: string,
  year: number,
  month1to12: number,
  type: "income" | "expense" = "expense"
) {
  const start = startOfMonthUTC(year, month1to12);
  const end = startOfNextMonthUTC(year, month1to12);

  const [grouped, categories] = await Promise.all([
    prisma.transaction.groupBy({
      by: ["categoryId"],
      where: { userId, type, date: { gte: start, lt: end } },
      _sum: { amount: true },
    }),
    prisma.category.findMany({ where: { userId } }),
  ]);

  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  return grouped
    .map((g) => {
      const cat = g.categoryId ? categoryMap.get(g.categoryId) : undefined;
      return {
        categoryId: g.categoryId,
        name: cat?.name ?? "Uncategorized",
        color: cat?.color ?? "#94a3b8",
        icon: cat?.icon ?? "tag",
        total: Number(g._sum.amount ?? 0),
      };
    })
    .filter((r) => r.total > 0)
    .sort((a, b) => b.total - a.total);
}

/** Income vs expense trend for the last `months` months + MoM % change. One range query. */
export async function getMonthlyTrend(userId: string, months = 6) {
  const now = todayUTC();
  const start = startOfMonthUTC(now.getUTCFullYear(), now.getUTCMonth() + 1 - (months - 1));

  const rows = await prisma.transaction.findMany({
    where: { userId, date: { gte: start } },
    select: { date: true, type: true, amount: true },
  });

  const buckets = new Map<string, { month: string; income: number; expense: number }>();
  for (let i = 0; i < months; i++) {
    const d = addMonthsUTC(start, i);
    const key = monthKey(d);
    buckets.set(key, { month: key, income: 0, expense: 0 });
  }

  for (const r of rows) {
    const key = monthKey(new Date(r.date));
    const bucket = buckets.get(key);
    if (!bucket) continue;
    const amt = Number(r.amount);
    if (r.type === "income") bucket.income += amt;
    else bucket.expense += amt;
  }

  const series = Array.from(buckets.values());

  const last = series[series.length - 1];
  const prev = series[series.length - 2];
  const pctChange = (curr: number, prior: number) => {
    if (prior === 0) return curr === 0 ? 0 : 100;
    return ((curr - prior) / prior) * 100;
  };

  const momChange = last && prev
    ? {
        incomePct: pctChange(last.income, prev.income),
        expensePct: pctChange(last.expense, prev.expense),
        netPct: pctChange(last.income - last.expense, prev.income - prev.expense),
      }
    : { incomePct: 0, expensePct: 0, netPct: 0 };

  return { series, momChange };
}
