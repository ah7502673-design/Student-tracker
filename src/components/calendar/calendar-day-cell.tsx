"use client";

import { motion } from "framer-motion";
import { cn, formatCurrencyCompact } from "@/lib/utils";
import type { CalendarDay } from "@/lib/api-client";

export function CalendarDayCell({
  dateKey,
  dayNumber,
  isCurrentMonth,
  isToday,
  isSelected,
  activity,
  currency,
  onSelect,
}: {
  dateKey: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  activity?: CalendarDay;
  currency: string;
  onSelect: (date: string) => void;
}) {
  const hasIncome = (activity?.income ?? 0) > 0;
  const hasExpense = (activity?.expense ?? 0) > 0;
  const hasActivity = hasIncome || hasExpense;

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(dateKey)}
      whileTap={{ scale: 0.97 }}
      className={cn(
        "group relative flex min-h-[68px] flex-col items-start gap-1 rounded-lg border p-1.5 text-left transition-colors sm:min-h-[92px] sm:p-2",
        isCurrentMonth ? "border-border bg-card" : "border-transparent bg-transparent",
        isSelected && "border-primary ring-1 ring-primary",
        !isSelected && isCurrentMonth && "hover:border-primary/40 hover:bg-secondary/40"
      )}
    >
      <span
        className={cn(
          "flex size-6 items-center justify-center rounded-full text-xs font-medium",
          isToday && "bg-primary text-primary-foreground",
          !isToday && isCurrentMonth && "text-foreground",
          !isCurrentMonth && "text-muted-foreground/40"
        )}
      >
        {dayNumber}
      </span>

      {isCurrentMonth && hasActivity && (
        <div className="mt-auto flex w-full flex-col gap-0.5">
          {/* Dots — always visible, work at any cell size */}
          <div className="flex items-center gap-1 sm:hidden">
            {hasIncome && <span className="size-1.5 rounded-full bg-income" />}
            {hasExpense && <span className="size-1.5 rounded-full bg-expense" />}
          </div>
          {/* Compact net figure — shown once cells have room */}
          <div className="hidden flex-col gap-0.5 text-[10px] leading-tight tabular-nums sm:flex">
            {hasIncome && (
              <span className="text-income">+{formatCurrencyCompact(activity!.income, currency)}</span>
            )}
            {hasExpense && (
              <span className="text-expense">-{formatCurrencyCompact(activity!.expense, currency)}</span>
            )}
          </div>
        </div>
      )}
    </motion.button>
  );
}
