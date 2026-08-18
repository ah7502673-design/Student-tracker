import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";
import { handleApiError, notFound } from "@/lib/server/api-helpers";
import { budgetInputSchema } from "@/lib/validations";
import { listBudgetsWithProgress, upsertBudget } from "@/lib/server/budgets.service";

export async function GET() {
  try {
    const user = await requireUser();
    const budgets = await listBudgetsWithProgress(user.id);
    return NextResponse.json({ budgets });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const input = budgetInputSchema.parse(body);
    const budget = await upsertBudget(user.id, input);
    if (!budget) return notFound("Category not found");
    return NextResponse.json({ budget }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
