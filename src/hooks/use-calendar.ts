"use client";

import { useQuery } from "@tanstack/react-query";
import { calendarApi } from "@/lib/api-client";
import { qk } from "@/lib/query-keys";

export function useCalendarMonth(year: number, month: number) {
  return useQuery({
    queryKey: qk.calendarMonth(year, month),
    queryFn: () => calendarApi.month(year, month),
    placeholderData: (prev) => prev,
  });
}

export function useCalendarDay(date: string | null) {
  return useQuery({
    queryKey: qk.calendarDay(date ?? ""),
    queryFn: () => calendarApi.day(date as string),
    enabled: !!date,
  });
}
