"use client";

import { motion } from "framer-motion";
import { format, parseISO } from "date-fns";
import { getCategoryIcon } from "@/lib/category-meta";
import { formatCurrency, cn } from "@/lib/utils";
import type { TransactionDTO } from "@/lib/api-client";

export function TransactionRow({
  transaction,
  currency,
  onClick,
  showDate = true,
}: {
  transaction: TransactionDTO;
  currency: string;
  onClick?: () => void;
  showDate?: boolean;
}) {
  const Icon = getCategoryIcon(transaction.category?.icon);
  const isIncome = transaction.type === "income";

  return (
    <motion.button
      type="button"
      onClick={onClick}
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -12 }}
      transition={{ duration: 0.2 }}
      className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-secondary/60"
    >
      <span
        className="flex size-9 shrink-0 items-center justify-center rounded-full"
        style={{
          backgroundColor: `${transaction.category?.color ?? "#94a3b8"}1a`,
          color: transaction.category?.color ?? "#94a3b8",
        }}
      >
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">
          {transaction.category?.name ?? "Uncategorized"}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {showDate && format(parseISO(transaction.date.slice(0, 10)), "MMM d, yyyy")}
          {showDate && transaction.note ? " · " : ""}
          {transaction.note}
        </p>
      </div>
      <span
        className={cn(
          "shrink-0 text-sm font-semibold tabular-nums",
          isIncome ? "text-income" : "text-expense"
        )}
      >
        {isIncome ? "+" : "-"}
        {formatCurrency(Number(transaction.amount), currency)}
      </span>
    </motion.button>
  );
}
