"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { budgetsApi } from "@/lib/api-client";
import { qk } from "@/lib/query-keys";
import type { BudgetInput } from "@/lib/validations";

export function useBudgets() {
  return useQuery({
    queryKey: qk.budgets(),
    queryFn: () => budgetsApi.list().then((r) => r.budgets),
  });
}

export function useUpsertBudget() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: BudgetInput) => budgetsApi.upsert(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["budgets"] });
      toast.success("Budget saved");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteBudget() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => budgetsApi.remove(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["budgets"] });
      toast.success("Budget removed");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
