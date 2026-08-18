import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";
import { handleApiError } from "@/lib/server/api-helpers";
import { transactionInputSchema, transactionQuerySchema } from "@/lib/validations";
import { createTransaction, listTransactions } from "@/lib/server/transactions.service";

export async function GET(request: NextRequest) {
  try {
    const user = await requireUser();
    const query = transactionQuerySchema.parse(
      Object.fromEntries(request.nextUrl.searchParams)
    );
    const result = await listTransactions(user.id, query);
    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const input = transactionInputSchema.parse(body);
    const transaction = await createTransaction(user.id, input);
    return NextResponse.json({ transaction }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
