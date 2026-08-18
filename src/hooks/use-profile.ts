"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { userApi } from "@/lib/api-client";
import { qk } from "@/lib/query-keys";
import type { ProfileInput } from "@/lib/validations";

export function useProfile() {
  return useQuery({
    queryKey: qk.profile(),
    queryFn: () => userApi.get().then((r) => r.user),
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ProfileInput) => userApi.update(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["profile"] });
      await queryClient.invalidateQueries({ queryKey: ["summary"] });
      await queryClient.invalidateQueries({ queryKey: ["calendar"] });
      await queryClient.invalidateQueries({ queryKey: ["analytics"] });
      await queryClient.invalidateQueries({ queryKey: ["budgets"] });
      toast.success("Profile updated");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
