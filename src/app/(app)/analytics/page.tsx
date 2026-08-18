"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/state-views";
import { CategoryPieChart } from "@/components/charts/category-pie-chart";
import { MonthlyLineChart } from "@/components/charts/monthly-line-chart";
import { MomChange } from "@/components/analytics/mom-change";
import { useAnalytics } from "@/hooks/use-analytics";
import { useCurrency } from "@/components/providers/currency-provider";

export default function AnalyticsPage() {
  const currency = useCurrency();
  const { data, isLoading, isError, refetch } = useAnalytics();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>
        <p className="text-sm text-muted-foreground">Understand where your money goes.</p>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
          <Skeleton className="h-72 w-full" />
          <Skeleton className="h-72 w-full" />
        </div>
      ) : isError || !data ? (
        <ErrorState description="Couldn't load analytics." onRetry={() => refetch()} />
      ) : (
        <>
          <MomChange
            incomePct={data.momChange.incomePct}
            expensePct={data.momChange.expensePct}
            netPct={data.momChange.netPct}
          />

          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold text-foreground">
                Income vs expenses — last 6 months
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-5">
              <MonthlyLineChart data={data.monthlyTrend} currency={currency} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold text-foreground">
                Spend by category — this month
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-5">
              <CategoryPieChart data={data.expenseBreakdown} currency={currency} />
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
