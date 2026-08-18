"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCategories } from "@/hooks/use-categories";
import { useUpsertBudget } from "@/hooks/use-budgets";
import { getCategoryIcon } from "@/lib/category-meta";
import type { BudgetDTO } from "@/lib/api-client";

export function BudgetFormDialog({
  open,
  onOpenChange,
  existingBudgets,
  editingBudget,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existingBudgets: BudgetDTO[];
  editingBudget?: BudgetDTO | null;
}) {
  const { data: categories } = useCategories("expense");
  const upsertMutation = useUpsertBudget();

  const [categoryId, setCategoryId] = React.useState("");
  const [limit, setLimit] = React.useState("");

  React.useEffect(() => {
    if (!open) return;
    setCategoryId(editingBudget?.categoryId ?? "");
    setLimit(editingBudget ? String(editingBudget.monthlyLimit) : "");
  }, [open, editingBudget]);

  const budgetedCategoryIds = new Set(existingBudgets.map((b) => b.categoryId));
  const availableCategories = categories?.filter(
    (c) => c.id === editingBudget?.categoryId || !budgetedCategoryIds.has(c.id)
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const numericLimit = Number(limit);
    if (!categoryId || !numericLimit || numericLimit <= 0) return;
    await upsertMutation.mutateAsync({ categoryId, monthlyLimit: numericLimit });
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editingBudget ? "Edit budget" : "New budget"}</DialogTitle>
          <DialogDescription>Set a monthly spending limit for a category.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="budget-category">Category</Label>
            <Select value={categoryId || undefined} onValueChange={setCategoryId} disabled={!!editingBudget}>
              <SelectTrigger id="budget-category" className="w-full">
                <SelectValue placeholder="Choose a category" />
              </SelectTrigger>
              <SelectContent>
                {availableCategories?.map((c) => {
                  const Icon = getCategoryIcon(c.icon);
                  return (
                    <SelectItem key={c.id} value={c.id}>
                      <Icon className="size-3.5" style={{ color: c.color }} />
                      {c.name}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
            {availableCategories?.length === 0 && !editingBudget && (
              <p className="text-xs text-muted-foreground">
                All expense categories already have a budget.
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="budget-limit">Monthly limit</Label>
            <Input
              id="budget-limit"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              required
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              placeholder="0.00"
            />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={upsertMutation.isPending || !categoryId}>
              {upsertMutation.isPending && <Loader2 className="size-4 animate-spin" />}
              Save budget
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
