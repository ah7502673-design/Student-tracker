"use client";

import * as React from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TransactionsFilters, DEFAULT_FILTERS, type TransactionFiltersValue } from "@/components/transactions/transactions-filters";
import { TransactionsList } from "@/components/transactions/transactions-list";
import { TransactionSheet } from "@/components/transactions/transaction-sheet";
import { useTransactions } from "@/hooks/use-transactions";
import { useCurrency } from "@/components/providers/currency-provider";
import type { TransactionDTO } from "@/lib/api-client";

const PAGE_SIZE = 20;

export default function TransactionsPage() {
  const currency = useCurrency();
  const [filters, setFilters] = React.useState<TransactionFiltersValue>(DEFAULT_FILTERS);
  const [page, setPage] = React.useState(1);
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [selected, setSelected] = React.useState<TransactionDTO | null>(null);

  const queryParams = {
    page,
    pageSize: PAGE_SIZE,
    type: filters.type === "all" ? undefined : filters.type,
    categoryId: filters.categoryId === "all" ? undefined : filters.categoryId,
    from: filters.from || undefined,
    to: filters.to || undefined,
    search: filters.search || undefined,
    sort: filters.sort,
  };

  const { data, isLoading, isError, refetch } = useTransactions(queryParams);

  function handleFiltersChange(next: TransactionFiltersValue) {
    setFilters(next);
    setPage(1);
  }

  function openCreate() {
    setSelected(null);
    setSheetOpen(true);
  }
  function openEdit(t: TransactionDTO) {
    setSelected(t);
    setSheetOpen(true);
  }

  const hasActiveFilters =
    filters.type !== "all" || filters.categoryId !== "all" || !!filters.from || !!filters.to || !!filters.search;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Transactions</h1>
          <p className="text-sm text-muted-foreground">
            {data ? `${data.total} total` : "All your income and expenses"}
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="size-4" />
          Add
        </Button>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-5 py-5">
          <TransactionsFilters value={filters} onChange={handleFiltersChange} />
          <TransactionsList
            items={data?.items ?? []}
            isLoading={isLoading}
            isError={isError}
            onRetry={() => refetch()}
            currency={currency}
            page={data?.page ?? page}
            totalPages={data?.totalPages ?? 1}
            onPageChange={setPage}
            onSelect={openEdit}
            hasActiveFilters={hasActiveFilters}
          />
        </CardContent>
      </Card>

      <TransactionSheet open={sheetOpen} onOpenChange={setSheetOpen} transaction={selected} />
    </div>
  );
}
