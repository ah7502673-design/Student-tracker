"use client";

import * as React from "react";
import { AnimatePresence } from "framer-motion";
import { Plus, Target } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/shared/state-views";
import { BudgetCard } from "@/components/budgets/budget-card";
import { BudgetFormDialog } from "@/components/budgets/budget-form-dialog";
import { useBudgets } from "@/hooks/use-budgets";
import { useCurrency } from "@/components/providers/currency-provider";
import type { BudgetDTO } from "@/lib/api-client";

export default function BudgetsPage() {
  const currency = useCurrency();
  const { data, isLoading, isError, refetch } = useBudgets();
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<BudgetDTO | null>(null);

  function openCreate() {
    setEditing(null);
    setDialogOpen(true);
  }
  function openEdit(b: BudgetDTO) {
    setEditing(b);
    setDialogOpen(true);
  }

  const overBudgetCount = data?.filter((b) => b.isOverBudget).length ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Budgets</h1>
          <p className="text-sm text-muted-foreground">
            {overBudgetCount > 0
              ? `${overBudgetCount} ${overBudgetCount === 1 ? "budget is" : "budgets are"} over limit`
              : "Set monthly limits to stay on track."}
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="size-4" />
          New budget
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 w-full rounded-xl" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState description="Couldn't load budgets." onRetry={() => refetch()} />
      ) : !data || data.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No budgets yet"
          description="Create a monthly limit for a category to start tracking."
          action={
            <Button size="sm" onClick={openCreate}>
              <Plus className="size-4" />
              New budget
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <AnimatePresence initial={false}>
            {data.map((b) => (
              <BudgetCard key={b.id} budget={b} currency={currency} onEdit={() => openEdit(b)} />
            ))}
          </AnimatePresence>
        </div>
      )}

      <BudgetFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        existingBudgets={data ?? []}
        editingBudget={editing}
      />
    </div>
  );
}
