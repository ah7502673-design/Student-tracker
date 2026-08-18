import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";
import { handleApiError } from "@/lib/server/api-helpers";
import { getCalendarMonth } from "@/lib/server/summary.service";
import { generateDueRecurringForUser } from "@/lib/server/recurring.service";
import { todayUTC } from "@/lib/server/date-utils";

/** ?year=2026&month=8 — one aggregation query for the whole month grid. */
export async function GET(request: NextRequest) {
  try {
    const user = await requireUser();
    await generateDueRecurringForUser(user.id);

    const now = todayUTC();
    const year = Number(request.nextUrl.searchParams.get("year")) || now.getUTCFullYear();
    const month = Number(request.nextUrl.searchParams.get("month")) || now.getUTCMonth() + 1;

    const days = await getCalendarMonth(user.id, year, month);
    return NextResponse.json({ year, month, days, currency: user.currency });
  } catch (err) {
    return handleApiError(err);
  }
}
