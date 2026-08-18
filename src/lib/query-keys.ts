import type { QueryClient } from "@tanstack/react-query";
import type { TransactionListParams } from "@/lib/api-client";

export const qk = {
  categories: (type?: "income" | "expense") => ["categories", type ?? "all"] as const,
  transactions: (params: TransactionListParams) => ["transactions", params] as const,
  budgets: () => ["budgets"] as const,
  summary: (year?: number, month?: number) => ["summary", year ?? 0, month ?? 0] as const,
  calendarMonth: (year: number, month: number) => ["calendar", "month", year, month] as const,
  calendarDay: (date: string) => ["calendar", "day", date] as const,
  analytics: (year?: number, month?: number) => ["analytics", year ?? 0, month ?? 0] as const,
  profile: () => ["profile"] as const,
};

/**
 * A transaction/category/budget mutation can affect the dashboard, calendar,
 * analytics and budget-progress views simultaneously (they all derive from
 * the same rows). Rather than hand-track every dependency, just refetch the
 * whole "finance" surface — cheap for a personal-finance dataset this size.
 */
export function invalidateFinanceQueries(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: ["transactions"] }),
    queryClient.invalidateQueries({ queryKey: ["summary"] }),
    queryClient.invalidateQueries({ queryKey: ["calendar"] }),
    queryClient.invalidateQueries({ queryKey: ["analytics"] }),
    queryClient.invalidateQueries({ queryKey: ["budgets"] }),
  ]);
}
