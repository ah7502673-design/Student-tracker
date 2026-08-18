"use client";

import * as React from "react";
import { Loader2, Repeat, Trash2 } from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { cn } from "@/lib/utils";
import { useCategories } from "@/hooks/use-categories";
import { useCreateTransaction, useDeleteTransaction, useUpdateTransaction } from "@/hooks/use-transactions";
import { getCategoryIcon } from "@/lib/category-meta";
import type { TransactionDTO } from "@/lib/api-client";

export interface TransactionSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction?: TransactionDTO | null;
  defaultDate?: string;
  onSaved?: () => void;
}

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function TransactionSheet({
  open,
  onOpenChange,
  transaction,
  defaultDate,
  onSaved,
}: TransactionSheetProps) {
  const isEdit = !!transaction;

  const [type, setType] = React.useState<"income" | "expense">("expense");
  const [amount, setAmount] = React.useState("");
  const [categoryId, setCategoryId] = React.useState<string>("");
  const [date, setDate] = React.useState(defaultDate ?? todayStr());
  const [note, setNote] = React.useState("");
  const [isRecurring, setIsRecurring] = React.useState(false);
  const [recurrenceFreq, setRecurrenceFreq] = React.useState<"weekly" | "monthly">("monthly");
  const [recurrenceEndDate, setRecurrenceEndDate] = React.useState("");
  const [confirmDelete, setConfirmDelete] = React.useState(false);

  const { data: categories } = useCategories(type);
  const createMutation = useCreateTransaction();
  const updateMutation = useUpdateTransaction();
  const deleteMutation = useDeleteTransaction();

  React.useEffect(() => {
    if (!open) return;
    if (transaction) {
      setType(transaction.type as "income" | "expense");
      setAmount(String(transaction.amount));
      setCategoryId(transaction.categoryId ?? "");
      setDate(transaction.date.slice(0, 10));
      setNote(transaction.note ?? "");
      setIsRecurring(transaction.isRecurring);
      setRecurrenceFreq((transaction.recurrenceFreq as "weekly" | "monthly") ?? "monthly");
      setRecurrenceEndDate(transaction.recurrenceEndDate ? transaction.recurrenceEndDate.slice(0, 10) : "");
    } else {
      setType("expense");
      setAmount("");
      setCategoryId("");
      setDate(defaultDate ?? todayStr());
      setNote("");
      setIsRecurring(false);
      setRecurrenceFreq("monthly");
      setRecurrenceEndDate("");
    }
  }, [open, transaction, defaultDate]);

  // Reset category if it no longer matches the selected type's list once loaded.
  React.useEffect(() => {
    if (!categories) return;
    if (categoryId && !categories.some((c) => c.id === categoryId)) {
      setCategoryId("");
    }
  }, [categories, categoryId]);

  const saving = createMutation.isPending || updateMutation.isPending;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) return;

    const payload = {
      type,
      amount: numericAmount,
      categoryId: categoryId || null,
      date,
      note: note || null,
      isRecurring,
      recurrenceFreq: isRecurring ? recurrenceFreq : null,
      recurrenceEndDate: isRecurring && recurrenceEndDate ? recurrenceEndDate : null,
    };

    if (isEdit && transaction) {
      await updateMutation.mutateAsync({ id: transaction.id, input: payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
    onOpenChange(false);
    onSaved?.();
  }

  async function handleDelete() {
    if (!transaction) return;
    await deleteMutation.mutateAsync(transaction.id);
    setConfirmDelete(false);
    onOpenChange(false);
    onSaved?.();
  }

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="flex flex-col">
          <SheetHeader>
            <SheetTitle>{isEdit ? "Edit transaction" : "Add transaction"}</SheetTitle>
            <SheetDescription>
              {isEdit ? "Update the details below." : "Log a new income or expense."}
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 pb-6">
            {/* Type toggle */}
            <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted p-1">
              {(["expense", "income"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={cn(
                    "rounded-md py-2 text-sm font-medium capitalize transition-colors",
                    type === t
                      ? t === "income"
                        ? "bg-income text-income-foreground shadow-sm"
                        : "bg-expense text-expense-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                required
                autoFocus
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="category">Category</Label>
              <Select value={categoryId || undefined} onValueChange={setCategoryId}>
                <SelectTrigger id="category" className="w-full">
                  <SelectValue placeholder="Uncategorized" />
                </SelectTrigger>
                <SelectContent>
                  {categories?.map((c) => {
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
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="date">Date</Label>
              <Input id="date" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="note">Note</Label>
              <Textarea
                id="note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Optional note…"
                rows={2}
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <div className="flex items-center gap-2">
                <Repeat className="size-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Recurring</p>
                  <p className="text-xs text-muted-foreground">Auto-generate future entries</p>
                </div>
              </div>
              <Switch checked={isRecurring} onCheckedChange={setIsRecurring} />
            </div>

            {isRecurring && (
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label>Frequency</Label>
                  <Select
                    value={recurrenceFreq}
                    onValueChange={(v) => setRecurrenceFreq(v as "weekly" | "monthly")}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="endDate">Ends (optional)</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={recurrenceEndDate}
                    onChange={(e) => setRecurrenceEndDate(e.target.value)}
                  />
                </div>
              </div>
            )}

            <SheetFooter className="mt-auto flex-row gap-2 p-0">
              {isEdit && (
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="text-destructive hover:bg-destructive/10"
                  onClick={() => setConfirmDelete(true)}
                >
                  <Trash2 className="size-4" />
                </Button>
              )}
              <Button type="submit" disabled={saving} className="flex-1">
                {saving && <Loader2 className="size-4 animate-spin" />}
                {isEdit ? "Save changes" : "Add transaction"}
              </Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete transaction?</AlertDialogTitle>
            <AlertDialogDescription>This action can&apos;t be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleDelete}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
