"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function CalendarHeader({
  year,
  month,
  onPrev,
  onNext,
  onToday,
}: {
  year: number;
  month: number; // 1-12
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-xl font-semibold tracking-tight">
        {MONTH_NAMES[month - 1]} {year}
      </h2>
      <div className="flex items-center gap-1.5">
        <Button variant="outline" size="sm" onClick={onToday}>
          Today
        </Button>
        <Button variant="outline" size="icon" onClick={onPrev} aria-label="Previous month">
          <ChevronLeft className="size-4" />
        </Button>
        <Button variant="outline" size="icon" onClick={onNext} aria-label="Next month">
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
