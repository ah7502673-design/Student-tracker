import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";
import { handleApiError } from "@/lib/server/api-helpers";
import { profileInputSchema } from "@/lib/validations";
import { updateProfile } from "@/lib/server/user.service";

export async function GET() {
  try {
    const user = await requireUser();
    return NextResponse.json({ user });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const input = profileInputSchema.parse(body);
    const updated = await updateProfile(user.id, input);
    return NextResponse.json({ user: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
