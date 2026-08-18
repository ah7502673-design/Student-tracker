"use client";

import {
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday as isTodayFn,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { CalendarDayCell } from "@/components/calendar/calendar-day-cell";
import type { CalendarDay } from "@/lib/api-client";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function CalendarGrid({
  year,
  month,
  days,
  currency,
  selectedDate,
  onSelectDate,
}: {
  year: number;
  month: number; // 1-12
  days: Record<string, CalendarDay>;
  currency: string;
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
}) {
  const monthStart = new Date(year, month - 1, 1);
  const monthEnd = endOfMonth(monthStart);
  const gridStart = startOfWeek(monthStart);
  const gridEnd = endOfWeek(monthEnd);
  const allDays = eachDayOfInterval({ start: gridStart, end: gridEnd });

  return (
    <div>
      <div className="mb-2 grid grid-cols-7 gap-1.5 px-0.5 text-center text-xs font-medium text-muted-foreground sm:gap-2">
        {WEEKDAYS.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {allDays.map((date) => {
          const key = format(date, "yyyy-MM-dd");
          return (
            <CalendarDayCell
              key={key}
              dateKey={key}
              dayNumber={date.getDate()}
              isCurrentMonth={isSameMonth(date, monthStart)}
              isToday={isTodayFn(date)}
              isSelected={!!selectedDate && isSameDay(date, new Date(`${selectedDate}T00:00:00`))}
              activity={days[key]}
              currency={currency}
              onSelect={onSelectDate}
            />
          );
        })}
      </div>
    </div>
  );
}
