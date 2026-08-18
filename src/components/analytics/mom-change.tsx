"use client";

import { TrendingDown, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function ChangePill({
  label,
  pct,
  goodWhenUp,
}: {
  label: string;
  pct: number;
  goodWhenUp: boolean;
}) {
  const isUp = pct >= 0;
  const isGood = isUp === goodWhenUp;

  return (
    <Card>
      <CardContent className="flex items-center justify-between py-4">
        <div>
          <p className="text-xs text-muted-foreground">{label} vs last month</p>
          <p
            className={cn(
              "mt-1 flex items-center gap-1 text-lg font-semibold tabular-nums",
              isGood ? "text-income" : "text-expense"
            )}
          >
            {isUp ? <TrendingUp className="size-4" /> : <TrendingDown className="size-4" />}
            {isUp ? "+" : ""}
            {pct.toFixed(1)}%
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export function MomChange({
  incomePct,
  expensePct,
  netPct,
}: {
  incomePct: number;
  expensePct: number;
  netPct: number;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <ChangePill label="Income" pct={incomePct} goodWhenUp />
      <ChangePill label="Expenses" pct={expensePct} goodWhenUp={false} />
      <ChangePill label="Net balance" pct={netPct} goodWhenUp />
    </div>
  );
}
