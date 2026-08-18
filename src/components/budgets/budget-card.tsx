"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { getCategoryIcon } from "@/lib/category-meta";
import { useDeleteBudget } from "@/hooks/use-budgets";
import { formatCurrency, cn } from "@/lib/utils";
import type { BudgetDTO } from "@/lib/api-client";

export function BudgetCard({
  budget,
  currency,
  onEdit,
}: {
  budget: BudgetDTO;
  currency: string;
  onEdit: () => void;
}) {
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const deleteMutation = useDeleteBudget();
  const Icon = getCategoryIcon(budget.category.icon);
  const percent = Math.min(100, budget.percent);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className={cn(
        "group rounded-xl border p-4",
        budget.isOverBudget ? "border-expense/40 bg-expense/5" : "border-border bg-card"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <span
            className="flex size-9 shrink-0 items-center justify-center rounded-full"
            style={{ backgroundColor: `${budget.category.color}1a`, color: budget.category.color }}
          >
            <Icon className="size-4" />
          </span>
          <div>
            <p className="text-sm font-medium">{budget.category.name}</p>
            <p className="text-xs text-muted-foreground">
              {formatCurrency(budget.spent, currency)} of {formatCurrency(budget.monthlyLimit, currency)}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
          <Button variant="ghost" size="icon" className="size-8" onClick={onEdit} aria-label="Edit">
            <Pencil className="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 text-destructive hover:bg-destructive/10"
            onClick={() => setConfirmOpen(true)}
            aria-label="Delete"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>

      <div className="mt-3">
        <Progress
          value={percent}
          indicatorClassName={budget.isOverBudget ? "bg-expense" : "bg-primary"}
        />
        <div className="mt-1.5 flex items-center justify-between text-xs">
          <span
            className={cn(
              "flex items-center gap-1 font-medium",
              budget.isOverBudget ? "text-expense" : "text-muted-foreground"
            )}
          >
            {budget.isOverBudget && <AlertTriangle className="size-3" />}
            {budget.percent.toFixed(0)}% used
          </span>
          <span className="text-muted-foreground">
            {budget.isOverBudget
              ? `${formatCurrency(Math.abs(budget.remaining), currency)} over`
              : `${formatCurrency(budget.remaining, currency)} left`}
          </span>
        </div>
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this budget?</AlertDialogTitle>
            <AlertDialogDescription>
              You can add it back anytime from the category list.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteMutation.mutate(budget.id)}
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
}
