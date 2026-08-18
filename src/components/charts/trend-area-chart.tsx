"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { format, parseISO } from "date-fns";
import { ChartLegend } from "@/components/charts/chart-legend";
import { CurrencyTooltip } from "@/components/charts/chart-tooltip";

export function TrendAreaChart({
  data,
  currency,
}: {
  data: { date: string; income: number; expense: number }[];
  currency: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      <ChartLegend
        items={[
          { label: "Income", color: "var(--color-income)" },
          { label: "Expenses", color: "var(--color-expense)" },
        ]}
      />
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="fillIncome" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-income)" stopOpacity={0.22} />
                <stop offset="100%" stopColor="var(--color-income)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="fillExpense" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-expense)" stopOpacity={0.22} />
                <stop offset="100%" stopColor="var(--color-expense)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="0" />
            <XAxis
              dataKey="date"
              tickFormatter={(d: string) => format(parseISO(d), "MMM d")}
              tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
              axisLine={{ stroke: "var(--color-border)" }}
              tickLine={false}
              minTickGap={28}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
              axisLine={false}
              tickLine={false}
              width={48}
              tickFormatter={(v: number) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : `${v}`)}
            />
            <Tooltip
              content={({ active, payload, label }) => (
                <CurrencyTooltip
                  active={active}
                  currency={currency}
                  label={label ? format(parseISO(label), "MMM d, yyyy") : undefined}
                  payload={payload?.map((p) => ({
                    name: p.name === "income" ? "Income" : "Expenses",
                    value: Number(p.value),
                    color: p.name === "income" ? "var(--color-income)" : "var(--color-expense)",
                  }))}
                />
              )}
            />
            <Area
              type="monotone"
              dataKey="income"
              name="income"
              stroke="var(--color-income)"
              strokeWidth={2}
              fill="url(#fillIncome)"
            />
            <Area
              type="monotone"
              dataKey="expense"
              name="expense"
              stroke="var(--color-expense)"
              strokeWidth={2}
              fill="url(#fillExpense)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
