"use client";

import { useQuery } from "@tanstack/react-query";
import { summaryApi } from "@/lib/api-client";
import { qk } from "@/lib/query-keys";

export function useSummary(year?: number, month?: number) {
  return useQuery({
    queryKey: qk.summary(year, month),
    queryFn: () => summaryApi.get(year, month),
  });
}
