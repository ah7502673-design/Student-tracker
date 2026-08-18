"use client";

import { AnimatePresence } from "framer-motion";
import { Receipt } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/state-views";
import { ErrorState } from "@/components/shared/state-views";
import { Pagination } from "@/components/shared/pagination";
import { TransactionRow } from "@/components/transactions/transaction-row";
import type { TransactionDTO } from "@/lib/api-client";

export function TransactionsList({
  items,
  isLoading,
  isError,
  onRetry,
  currency,
  page,
  totalPages,
  onPageChange,
  onSelect,
  hasActiveFilters,
}: {
  items: TransactionDTO[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  currency: string;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onSelect: (t: TransactionDTO) => void;
  hasActiveFilters: boolean;
}) {
  if (isLoading) {
    return (
      <div className="flex flex-col gap-2">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-14 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (isError) {
    return <ErrorState description="Couldn't load transactions." onRetry={onRetry} />;
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={Receipt}
        title={hasActiveFilters ? "No matching transactions" : "No transactions yet"}
        description={
          hasActiveFilters
            ? "Try adjusting your filters."
            : "Add your first income or expense to get started."
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-col divide-y divide-border">
        <AnimatePresence initial={false}>
          {items.map((t) => (
            <TransactionRow key={t.id} transaction={t} currency={currency} onClick={() => onSelect(t)} />
          ))}
        </AnimatePresence>
      </div>
      <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
    </div>
  );
}
