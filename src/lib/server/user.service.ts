import { prisma } from "@/lib/prisma";
import type { ProfileInput } from "@/lib/validations";

export async function updateProfile(userId: string, input: ProfileInput) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      currency: input.currency,
    },
  });
}
