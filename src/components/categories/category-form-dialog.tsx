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
import { IconPicker } from "@/components/categories/icon-picker";
import { ColorPicker } from "@/components/categories/color-picker";
import { CATEGORY_COLORS } from "@/lib/category-meta";
import { useCreateCategory, useUpdateCategory } from "@/hooks/use-categories";
import type { CategoryDTO } from "@/lib/api-client";

export function CategoryFormDialog({
  open,
  onOpenChange,
  category,
  defaultType,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category?: CategoryDTO | null;
  defaultType: "income" | "expense";
}) {
  const isEdit = !!category;
  const [name, setName] = React.useState("");
  const [type, setType] = React.useState<"income" | "expense">(defaultType);
  const [icon, setIcon] = React.useState("tag");
  const [color, setColor] = React.useState(CATEGORY_COLORS[0]);

  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const saving = createMutation.isPending || updateMutation.isPending;

  React.useEffect(() => {
    if (!open) return;
    if (category) {
      setName(category.name);
      setType(category.type as "income" | "expense");
      setIcon(category.icon);
      setColor(category.color);
    } else {
      setName("");
      setType(defaultType);
      setIcon("tag");
      setColor(CATEGORY_COLORS[0]);
    }
  }, [open, category, defaultType]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const input = { name: name.trim(), type, color, icon };
    if (isEdit && category) {
      await updateMutation.mutateAsync({ id: category.id, input });
    } else {
      await createMutation.mutateAsync(input);
    }
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit category" : "New category"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update this category's details." : "Categories help you organize transactions."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted p-1">
            {(["expense", "income"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`rounded-md py-2 text-sm font-medium capitalize transition-colors ${
                  type === t
                    ? t === "income"
                      ? "bg-income text-income-foreground shadow-sm"
                      : "bg-expense text-expense-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="cat-name">Name</Label>
            <Input
              id="cat-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Groceries"
              autoFocus
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Color</Label>
            <ColorPicker value={color} onChange={setColor} />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Icon</Label>
            <IconPicker value={icon} onChange={setIcon} color={color} />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="size-4 animate-spin" />}
              {isEdit ? "Save changes" : "Create category"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
