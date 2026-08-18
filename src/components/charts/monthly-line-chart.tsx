"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartLegend } from "@/components/charts/chart-legend";
import { CurrencyTooltip } from "@/components/charts/chart-tooltip";

function monthLabel(key: string) {
  const [y, m] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-US", {
    month: "short",
    year: "2-digit",
    timeZone: "UTC",
  });
}

export function MonthlyLineChart({
  data,
  currency,
}: {
  data: { month: string; income: number; expense: number }[];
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
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--color-border)" />
            <XAxis
              dataKey="month"
              tickFormatter={monthLabel}
              tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
              axisLine={{ stroke: "var(--color-border)" }}
              tickLine={false}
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
                  label={label ? monthLabel(label) : undefined}
                  payload={payload?.map((p) => ({
                    name: p.name === "income" ? "Income" : "Expenses",
                    value: Number(p.value),
                    color: p.name === "income" ? "var(--color-income)" : "var(--color-expense)",
                  }))}
                />
              )}
            />
            <Line
              type="monotone"
              dataKey="income"
              name="income"
              stroke="var(--color-income)"
              strokeWidth={2}
              dot={{ r: 4, fill: "var(--color-income)", strokeWidth: 0 }}
            />
            <Line
              type="monotone"
              dataKey="expense"
              name="expense"
              stroke="var(--color-expense)"
              strokeWidth={2}
              dot={{ r: 4, fill: "var(--color-expense)", strokeWidth: 0 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
