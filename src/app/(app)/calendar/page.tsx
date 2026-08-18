"use client";

import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/state-views";
import { CalendarHeader } from "@/components/calendar/calendar-header";
import { CalendarGrid } from "@/components/calendar/calendar-grid";
import { DayDetailSheet } from "@/components/calendar/day-detail-sheet";
import { TransactionSheet } from "@/components/transactions/transaction-sheet";
import { useCalendarMonth } from "@/hooks/use-calendar";
import { useCurrency } from "@/components/providers/currency-provider";
import { formatCurrency } from "@/lib/utils";
import type { TransactionDTO } from "@/lib/api-client";

function todayParts() {
  const d = new Date();
  return { year: d.getFullYear(), month: d.getMonth() + 1 };
}

export default function CalendarPage() {
  const currency = useCurrency();
  const [{ year, month }, setCursor] = React.useState(todayParts());
  const { data, isLoading, isError, refetch } = useCalendarMonth(year, month);

  const [selectedDate, setSelectedDate] = React.useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [sheetDefaultDate, setSheetDefaultDate] = React.useState<string | undefined>();
  const [editingTransaction, setEditingTransaction] = React.useState<TransactionDTO | null>(null);

  function goPrev() {
    setCursor((c) => (c.month === 1 ? { year: c.year - 1, month: 12 } : { year: c.year, month: c.month - 1 }));
  }
  function goNext() {
    setCursor((c) => (c.month === 12 ? { year: c.year + 1, month: 1 } : { year: c.year, month: c.month + 1 }));
  }
  function goToday() {
    setCursor(todayParts());
  }

  function handleAddForDate(date: string) {
    setEditingTransaction(null);
    setSheetDefaultDate(date);
    setSheetOpen(true);
  }
  function handleEditTransaction(t: TransactionDTO) {
    setEditingTransaction(t);
    setSheetDefaultDate(undefined);
    setSheetOpen(true);
  }

  const monthTotals = React.useMemo(() => {
    if (!data) return { income: 0, expense: 0 };
    return Object.values(data.days).reduce(
      (acc, d) => ({ income: acc.income + d.income, expense: acc.expense + d.expense }),
      { income: 0, expense: 0 }
    );
  }, [data]);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Calendar</h1>
        <p className="text-sm text-muted-foreground">
          Tap any day to see its transactions or add a new one.
        </p>
      </div>

      <CalendarHeader year={year} month={month} onPrev={goPrev} onNext={goNext} onToday={goToday} />

      {!isLoading && data && (
        <div className="flex flex-wrap gap-4 text-sm">
          <span className="text-muted-foreground">
            Income{" "}
            <span className="font-semibold text-income">
              {formatCurrency(monthTotals.income, currency)}
            </span>
          </span>
          <span className="text-muted-foreground">
            Expenses{" "}
            <span className="font-semibold text-expense">
              {formatCurrency(monthTotals.expense, currency)}
            </span>
          </span>
        </div>
      )}

      <Card>
        <CardContent className="py-4">
          {isLoading ? (
            <Skeleton className="h-[420px] w-full" />
          ) : isError || !data ? (
            <ErrorState description="Couldn't load the calendar." onRetry={() => refetch()} />
          ) : (
            <CalendarGrid
              year={year}
              month={month}
              days={data.days}
              currency={currency}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
            />
          )}
        </CardContent>
      </Card>

      <DayDetailSheet
        date={selectedDate}
        onClose={() => setSelectedDate(null)}
        currency={currency}
        onAddTransaction={handleAddForDate}
        onEditTransaction={handleEditTransaction}
      />

      <TransactionSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        transaction={editingTransaction}
        defaultDate={sheetDefaultDate}
      />
    </div>
  );
}
