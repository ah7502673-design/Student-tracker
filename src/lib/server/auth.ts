import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/supabase/server";
import type { User } from "@prisma/client";

/**
 * Resolves the current request's authenticated app user (the Prisma `User`
 * row, not the raw Supabase auth user). Returns null when unauthenticated.
 *
 * If the Supabase `on_auth_user_created` trigger (supabase/sql/001_user_sync_trigger.sql)
 * hasn't run yet for some reason, this lazily creates the row so the app
 * never hard-fails on a missing profile.
 */
export async function getCurrentUser(): Promise<User | null> {
  const authUser = await getAuthUser();
  if (!authUser || !authUser.email) return null;

  const existing = await prisma.user.findUnique({ where: { id: authUser.id } });
  if (existing) return existing;

  return prisma.user.upsert({
    where: { id: authUser.id },
    update: {},
    create: {
      id: authUser.id,
      email: authUser.email,
      name:
        (authUser.user_metadata?.name as string | undefined) ??
        (authUser.user_metadata?.full_name as string | undefined) ??
        null,
      currency: "USD",
    },
  });
}

/** Throws a 401-shaped error object; catch in route handlers and return NextResponse. */
export class UnauthorizedError extends Error {
  status = 401;
  constructor() {
    super("Unauthorized");
  }
}

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) throw new UnauthorizedError();
  return user;
}
