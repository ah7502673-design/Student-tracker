"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { categoriesApi, type CategoryDTO } from "@/lib/api-client";
import { invalidateFinanceQueries, qk } from "@/lib/query-keys";
import type { CategoryInput } from "@/lib/validations";

export function useCategories(type?: "income" | "expense") {
  return useQuery({
    queryKey: qk.categories(type),
    queryFn: () => categoriesApi.list(type).then((r) => r.categories),
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CategoryInput) => categoriesApi.create(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["categories"] });
      toast.success("Category created");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<CategoryInput> }) =>
      categoriesApi.update(id, input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["categories"] });
      await invalidateFinanceQueries(queryClient);
      toast.success("Category updated");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => categoriesApi.remove(id),
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: ["categories"] });
      const previous = queryClient.getQueriesData<CategoryDTO[]>({ queryKey: ["categories"] });
      queryClient.setQueriesData<CategoryDTO[]>({ queryKey: ["categories"] }, (old) =>
        old ? old.filter((c) => c.id !== id) : old
      );
      return { previous };
    },
    onError: (err: Error, _id, context) => {
      context?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data));
      toast.error(err.message);
    },
    onSuccess: async () => {
      await invalidateFinanceQueries(queryClient);
      toast.success("Category deleted");
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["categories"] }),
  });
}
