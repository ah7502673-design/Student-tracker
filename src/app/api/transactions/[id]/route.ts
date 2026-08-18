import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";
import { handleApiError, notFound } from "@/lib/server/api-helpers";
import { transactionUpdateSchema } from "@/lib/validations";
import { deleteTransaction, getTransaction, updateTransaction } from "@/lib/server/transactions.service";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const transaction = await getTransaction(user.id, id);
    if (!transaction) return notFound("Transaction not found");
    return NextResponse.json({ transaction });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const body = await request.json();
    const input = transactionUpdateSchema.parse(body);
    const transaction = await updateTransaction(user.id, id, input);
    if (!transaction) return notFound("Transaction not found");
    return NextResponse.json({ transaction });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const transaction = await deleteTransaction(user.id, id);
    if (!transaction) return notFound("Transaction not found");
    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
