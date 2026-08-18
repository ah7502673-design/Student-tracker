import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/server/auth";
import { handleApiError } from "@/lib/server/api-helpers";
import {
  generateDueRecurringForAllUsers,
  generateDueRecurringForUser,
} from "@/lib/server/recurring.service";

/**
 * POST /api/recurring/generate
 *
 * Two ways to call this:
 * 1. As the logged-in user (browser) — catches up only that user's recurring
 *    transactions. This also happens automatically on dashboard/calendar loads,
 *    so calling it manually is rarely necessary.
 * 2. As a cron job (Vercel Cron, Supabase Cron, GitHub Actions, etc.) — send
 *    `Authorization: Bearer <CRON_SECRET>` to catch up every user at once.
 */
export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    if (cronSecret && authHeader === `Bearer ${cronSecret}`) {
      const result = await generateDueRecurringForAllUsers();
      return NextResponse.json({ mode: "cron", ...result });
    }

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const created = await generateDueRecurringForUser(user.id);
    return NextResponse.json({ mode: "user", transactionsCreated: created });
  } catch (err) {
    return handleApiError(err);
  }
}
