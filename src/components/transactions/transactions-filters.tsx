"use client";

import * as React from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCategories } from "@/hooks/use-categories";
import type { TransactionListParams } from "@/lib/api-client";

export interface TransactionFiltersValue {
  search: string;
  type: "all" | "income" | "expense";
  categoryId: string; // "all" | uuid
  from: string;
  to: string;
  sort: TransactionListParams["sort"];
}

export const DEFAULT_FILTERS: TransactionFiltersValue = {
  search: "",
  type: "all",
  categoryId: "all",
  from: "",
  to: "",
  sort: "date_desc",
};

export function TransactionsFilters({
  value,
  onChange,
}: {
  value: TransactionFiltersValue;
  onChange: (value: TransactionFiltersValue) => void;
}) {
  const [searchInput, setSearchInput] = React.useState(value.search);
  const { data: categories } = useCategories();

  React.useEffect(() => {
    const timeout = setTimeout(() => {
      if (searchInput !== value.search) onChange({ ...value, search: searchInput });
    }, 350);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const hasActiveFilters =
    value.type !== "all" || value.categoryId !== "all" || value.from || value.to || value.search;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search notes…"
            className="pl-8"
          />
        </div>

        <Select value={value.type} onValueChange={(v) => onChange({ ...value, type: v as TransactionFiltersValue["type"] })}>
          <SelectTrigger className="w-full sm:w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            <SelectItem value="income">Income</SelectItem>
            <SelectItem value="expense">Expense</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={value.categoryId}
          onValueChange={(v) => onChange({ ...value, categoryId: v })}
        >
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories?.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={value.sort} onValueChange={(v) => onChange({ ...value, sort: v as TransactionFiltersValue["sort"] })}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="date_desc">Newest first</SelectItem>
            <SelectItem value="date_asc">Oldest first</SelectItem>
            <SelectItem value="amount_desc">Highest amount</SelectItem>
            <SelectItem value="amount_asc">Lowest amount</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
          From
          <Input
            type="date"
            value={value.from}
            onChange={(e) => onChange({ ...value, from: e.target.value })}
            className="h-8 w-auto"
          />
        </label>
        <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
          To
          <Input
            type="date"
            value={value.to}
            onChange={(e) => onChange({ ...value, to: e.target.value })}
            className="h-8 w-auto"
          />
        </label>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearchInput("");
              onChange(DEFAULT_FILTERS);
            }}
          >
            <X className="size-3.5" />
            Clear filters
          </Button>
        )}
      </div>
    </div>
  );
}
