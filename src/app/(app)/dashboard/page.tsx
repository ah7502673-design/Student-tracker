"use client";

import * as React from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SummaryCards } from "@/components/dashboard/summary-cards";
import { TrendAreaChart } from "@/components/charts/trend-area-chart";
import { RecentTransactions } from "@/components/dashboard/recent-transactions";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { ErrorState } from "@/components/shared/state-views";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TransactionSheet } from "@/components/transactions/transaction-sheet";
import { useSummary } from "@/hooks/use-summary";
import { useCurrency } from "@/components/providers/currency-provider";
import type { TransactionDTO } from "@/lib/api-client";

export default function DashboardPage() {
  const currency = useCurrency();
  const { data, isLoading, isError, refetch } = useSummary();
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [selected, setSelected] = React.useState<TransactionDTO | null>(null);

  function openCreate() {
    setSelected(null);
    setSheetOpen(true);
  }

  function openEdit(t: TransactionDTO) {
    setSelected(t);
    setSheetOpen(true);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Your overview for this month.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="size-4" />
          Add transaction
        </Button>
      </div>

      {isLoading ? (
        <DashboardSkeleton />
      ) : isError || !data ? (
        <ErrorState description="Couldn't load your dashboard." onRetry={() => refetch()} />
      ) : (
        <>
          <SummaryCards
            income={data.month.income}
            expense={data.month.expense}
            balance={data.month.balance}
            currency={currency}
          />

          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold text-foreground">
                Last 30 days
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-5">
              <TrendAreaChart data={data.trend} currency={currency} />
            </CardContent>
          </Card>

          <RecentTransactions
            transactions={data.recentTransactions}
            currency={currency}
            onSelect={openEdit}
          />
        </>
      )}

      <TransactionSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        transaction={selected}
      />
    </div>
  );
}
