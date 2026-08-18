import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";
import { handleApiError } from "@/lib/server/api-helpers";
import { listTransactionsForDate } from "@/lib/server/transactions.service";

/** ?date=yyyy-MM-dd — every transaction for a single day plus its totals. */
export async function GET(request: NextRequest) {
  try {
    const user = await requireUser();
    const date = request.nextUrl.searchParams.get("date");
    if (!date) {
      return NextResponse.json({ error: "date is required (yyyy-MM-dd)" }, { status: 400 });
    }

    const transactions = await listTransactionsForDate(user.id, date);
    const income = transactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + Number(t.amount), 0);
    const expense = transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + Number(t.amount), 0);

    return NextResponse.json({
      date,
      transactions,
      income,
      expense,
      net: income - expense,
      currency: user.currency,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
