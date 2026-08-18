"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { PieChart as PieIcon } from "lucide-react";
import { EmptyState } from "@/components/shared/state-views";
import { formatCurrency } from "@/lib/utils";
import { getCategoryIcon } from "@/lib/category-meta";
import type { CategoryBreakdownItem } from "@/lib/api-client";

export function CategoryPieChart({
  data,
  currency,
}: {
  data: CategoryBreakdownItem[];
  currency: string;
}) {
  if (data.length === 0) {
    return (
      <EmptyState
        icon={PieIcon}
        title="No spending yet this month"
        description="Add a transaction to see your breakdown."
      />
    );
  }

  const total = data.reduce((sum, d) => sum + d.total, 0);

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
      <div className="mx-auto h-56 w-56 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="total"
              nameKey="name"
              innerRadius="62%"
              outerRadius="100%"
              paddingAngle={2}
              stroke="var(--color-card)"
              strokeWidth={2}
            >
              {data.map((entry) => (
                <Cell key={entry.categoryId ?? entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const item = payload[0].payload as CategoryBreakdownItem;
                const pct = total > 0 ? (item.total / total) * 100 : 0;
                return (
                  <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-md">
                    <div className="flex items-center gap-2">
                      <span className="size-2 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="font-medium text-foreground">{item.name}</span>
                    </div>
                    <p className="mt-1 tabular-nums text-muted-foreground">
                      {formatCurrency(item.total, currency)} · {pct.toFixed(1)}%
                    </p>
                  </div>
                );
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        {data.map((item) => {
          const Icon = getCategoryIcon(item.icon);
          const pct = total > 0 ? (item.total / total) * 100 : 0;
          return (
            <div key={item.categoryId ?? item.name} className="flex items-center gap-2.5 py-1">
              <span
                className="flex size-7 shrink-0 items-center justify-center rounded-full"
                style={{ backgroundColor: `${item.color}1a`, color: item.color }}
              >
                <Icon className="size-3.5" />
              </span>
              <span className="min-w-0 flex-1 truncate text-sm">{item.name}</span>
              <span className="shrink-0 text-xs text-muted-foreground">{pct.toFixed(0)}%</span>
              <span className="w-20 shrink-0 text-right text-sm font-medium tabular-nums">
                {formatCurrency(item.total, currency)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
