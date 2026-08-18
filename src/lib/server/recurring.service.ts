import { prisma } from "@/lib/prisma";
import { addDaysUTC, addMonthsUTC, todayUTC } from "@/lib/server/date-utils";

const MAX_OCCURRENCES_PER_RUN = 500;

function nextDate(from: Date, freq: "weekly" | "monthly") {
  return freq === "weekly" ? addDaysUTC(from, 7) : addMonthsUTC(from, 1);
}

/**
 * Catches up recurring transactions for one user: for every "template"
 * transaction marked isRecurring, generates any missing occurrences between
 * its last generated date and today (inclusive), respecting recurrenceEndDate.
 * Idempotent — safe to call as often as you like (e.g. on every dashboard load).
 */
export async function generateDueRecurringForUser(userId: string) {
  const templates = await prisma.transaction.findMany({
    where: { userId, isRecurring: true, parentId: null, recurrenceFreq: { not: null } },
  });

  if (templates.length === 0) return 0;

  const today = todayUTC();
  let created = 0;

  for (const template of templates) {
    const freq = template.recurrenceFreq;
    if (!freq) continue;

    const latestChild = await prisma.transaction.findFirst({
      where: { parentId: template.id },
      orderBy: { date: "desc" },
    });

    let cursor = new Date(latestChild ? latestChild.date : template.date);
    const endDate = template.recurrenceEndDate ? new Date(template.recurrenceEndDate) : null;

    const occurrences: Date[] = [];
    for (let i = 0; i < MAX_OCCURRENCES_PER_RUN; i++) {
      const next = nextDate(cursor, freq);
      if (next > today) break;
      if (endDate && next > endDate) break;
      occurrences.push(next);
      cursor = next;
    }

    if (occurrences.length === 0) continue;

    await prisma.transaction.createMany({
      data: occurrences.map((date) => ({
        userId,
        categoryId: template.categoryId,
        amount: template.amount,
        type: template.type,
        note: template.note,
        date,
        isRecurring: false,
        parentId: template.id,
      })),
    });
    created += occurrences.length;
  }

  return created;
}

/** For the cron/admin endpoint: runs the catch-up across every user that has recurring templates. */
export async function generateDueRecurringForAllUsers() {
  const userIds = await prisma.transaction.findMany({
    where: { isRecurring: true, parentId: null },
    select: { userId: true },
    distinct: ["userId"],
  });

  let totalCreated = 0;
  for (const { userId } of userIds) {
    totalCreated += await generateDueRecurringForUser(userId);
  }
  return { usersProcessed: userIds.length, transactionsCreated: totalCreated };
}
