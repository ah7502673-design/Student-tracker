import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";
import { handleApiError } from "@/lib/server/api-helpers";
import { getCategoryBreakdown, getMonthlyTrend } from "@/lib/server/summary.service";
import { todayUTC } from "@/lib/server/date-utils";

export async function GET(request: NextRequest) {
  try {
    const user = await requireUser();
    const now = todayUTC();
    const year = Number(request.nextUrl.searchParams.get("year")) || now.getUTCFullYear();
    const month = Number(request.nextUrl.searchParams.get("month")) || now.getUTCMonth() + 1;

    const [expenseBreakdown, incomeBreakdown, monthly] = await Promise.all([
      getCategoryBreakdown(user.id, year, month, "expense"),
      getCategoryBreakdown(user.id, year, month, "income"),
      getMonthlyTrend(user.id, 6),
    ]);

    return NextResponse.json({
      currency: user.currency,
      expenseBreakdown,
      incomeBreakdown,
      monthlyTrend: monthly.series,
      momChange: monthly.momChange,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
