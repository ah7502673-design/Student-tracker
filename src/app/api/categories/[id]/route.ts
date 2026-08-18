import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";
import { handleApiError, notFound } from "@/lib/server/api-helpers";
import { categoryInputSchema } from "@/lib/validations";
import { deleteCategory, updateCategory } from "@/lib/server/categories.service";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const body = await request.json();
    const input = categoryInputSchema.partial().parse(body);
    const category = await updateCategory(user.id, id, input);
    if (!category) return notFound("Category not found");
    return NextResponse.json({ category });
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
    const category = await deleteCategory(user.id, id);
    if (!category) return notFound("Category not found");
    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
