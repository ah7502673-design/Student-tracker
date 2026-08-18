import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";
import { handleApiError, notFound } from "@/lib/server/api-helpers";
import { deleteBudget } from "@/lib/server/budgets.service";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const budget = await deleteBudget(user.id, id);
    if (!budget) return notFound("Budget not found");
    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
