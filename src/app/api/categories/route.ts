import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";
import { handleApiError } from "@/lib/server/api-helpers";
import { categoryInputSchema, transactionTypeSchema } from "@/lib/validations";
import { createCategory, ensureDefaultCategories, listCategories } from "@/lib/server/categories.service";

export async function GET(request: NextRequest) {
  try {
    const user = await requireUser();
    await ensureDefaultCategories(user.id);

    const typeParam = request.nextUrl.searchParams.get("type");
    const type = typeParam ? transactionTypeSchema.parse(typeParam) : undefined;

    const categories = await listCategories(user.id, type);
    return NextResponse.json({ categories });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const input = categoryInputSchema.parse(body);
    const category = await createCategory(user.id, input);
    return NextResponse.json({ category }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
