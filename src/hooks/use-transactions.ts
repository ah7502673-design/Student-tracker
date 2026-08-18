"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  transactionsApi,
  type TransactionInputDTO,
  type TransactionListParams,
} from "@/lib/api-client";
import { invalidateFinanceQueries, qk } from "@/lib/query-keys";

export function useTransactions(params: TransactionListParams) {
  return useQuery({
    queryKey: qk.transactions(params),
    queryFn: () => transactionsApi.list(params),
    placeholderData: (prev) => prev,
  });
}

export function useCreateTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: TransactionInputDTO) => transactionsApi.create(input),
    onSuccess: async () => {
      await invalidateFinanceQueries(queryClient);
      toast.success("Transaction added");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<TransactionInputDTO> }) =>
      transactionsApi.update(id, input),
    onSuccess: async () => {
      await invalidateFinanceQueries(queryClient);
      toast.success("Transaction updated");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => transactionsApi.remove(id),
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: ["transactions"] });
      const previousLists = queryClient.getQueriesData<{
        items: { id: string }[];
        total: number;
      }>({ queryKey: ["transactions"] });

      queryClient.setQueriesData<{ items: { id: string }[]; total: number } | undefined>(
        { queryKey: ["transactions"] },
        (old) =>
          old
            ? { ...old, items: old.items.filter((t) => t.id !== id), total: Math.max(0, old.total - 1) }
            : old
      );

      return { previousLists };
    },
    onError: (err: Error, _id, context) => {
      context?.previousLists.forEach(([key, data]) => queryClient.setQueryData(key, data));
      toast.error(err.message);
    },
    onSuccess: async () => {
      await invalidateFinanceQueries(queryClient);
      toast.success("Transaction deleted");
    },
  });
}
