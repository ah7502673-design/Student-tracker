"use client";

import { useQuery } from "@tanstack/react-query";
import { analyticsApi } from "@/lib/api-client";
import { qk } from "@/lib/query-keys";

export function useAnalytics(year?: number, month?: number) {
  return useQuery({
    queryKey: qk.analytics(year, month),
    queryFn: () => analyticsApi.get(year, month),
  });
}
