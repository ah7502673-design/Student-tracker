"use client";

import { AnimatePresence } from "framer-motion";
import { format, parseISO } from "date-fns";
import { Plus, Receipt } from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/state-views";
import { TransactionRow } from "@/components/transactions/transaction-row";
import { useCalendarDay } from "@/hooks/use-calendar";
import { formatCurrency } from "@/lib/utils";
import type { TransactionDTO } from "@/lib/api-client";

export function DayDetailSheet({
  date,
  onClose,
  currency,
  onAddTransaction,
  onEditTransaction,
}: {
  date: string | null;
  onClose: () => void;
  currency: string;
  onAddTransaction: (date: string) => void;
  onEditTransaction: (t: TransactionDTO) => void;
}) {
  const { data, isLoading } = useCalendarDay(date);

  return (
    <Sheet open={!!date} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="flex flex-col">
        <SheetHeader>
          <SheetTitle>{date ? format(parseISO(date), "EEEE, MMMM d, yyyy") : ""}</SheetTitle>
          <SheetDescription>Day summary and transactions</SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-5 overflow-y-auto px-6 pb-6">
          {isLoading ? (
            <div className="grid grid-cols-3 gap-2">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-16 rounded-lg" />
              ))}
            </div>
          ) : (
            data && (
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-lg border border-border p-3">
                  <p className="text-[11px] text-muted-foreground">Income</p>
                  <p className="mt-0.5 text-sm font-semibold text-income tabular-nums">
                    {formatCurrency(data.income, currency)}
                  </p>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <p className="text-[11px] text-muted-foreground">Expense</p>
                  <p className="mt-0.5 text-sm font-semibold text-expense tabular-nums">
                    {formatCurrency(data.expense, currency)}
                  </p>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <p className="text-[11px] text-muted-foreground">Net</p>
                  <p className="mt-0.5 text-sm font-semibold tabular-nums">
                    {formatCurrency(data.net, currency)}
                  </p>
                </div>
              </div>
            )
          )}

          <Button onClick={() => date && onAddTransaction(date)} className="w-full">
            <Plus className="size-4" />
            Add transaction for this day
          </Button>

          <div className="flex flex-col divide-y divide-border">
            {isLoading ? (
              [0, 1, 2].map((i) => <Skeleton key={i} className="my-1 h-14 w-full rounded-lg" />)
            ) : !data || data.transactions.length === 0 ? (
              <EmptyState icon={Receipt} title="No transactions on this day" />
            ) : (
              <AnimatePresence initial={false}>
                {data.transactions.map((t) => (
                  <TransactionRow
                    key={t.id}
                    transaction={t}
                    currency={currency}
                    showDate={false}
                    onClick={() => onEditTransaction(t)}
                  />
                ))}
              </AnimatePresence>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
