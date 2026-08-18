import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";
import { handleApiError } from "@/lib/server/api-helpers";
import { getMonthSummary, getRecentTransactions, getTrend } from "@/lib/server/summary.service";
import { generateDueRecurringForUser } from "@/lib/server/recurring.service";
import { todayUTC } from "@/lib/server/date-utils";

/**
 * Dashboard endpoint: current month totals + 30-day trend + recent
 * transactions, in a small fixed number of queries (not one per day/item).
 */
export async function GET(request: NextRequest) {
  try {
    const user = await requireUser();
    await generateDueRecurringForUser(user.id);

    const now = todayUTC();
    const year = Number(request.nextUrl.searchParams.get("year")) || now.getUTCFullYear();
    const month = Number(request.nextUrl.searchParams.get("month")) || now.getUTCMonth() + 1;

    const [monthSummary, trend, recent] = await Promise.all([
      getMonthSummary(user.id, year, month),
      getTrend(user.id, 30),
      getRecentTransactions(user.id, 8),
    ]);

    return NextResponse.json({
      currency: user.currency,
      month: { year, month, ...monthSummary },
      trend,
      recentTransactions: recent,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
