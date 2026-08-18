"use client";

import * as React from "react";
import { AnimatePresence } from "framer-motion";
import { Plus, Shapes } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/shared/state-views";
import { CategoryCard } from "@/components/categories/category-card";
import { CategoryFormDialog } from "@/components/categories/category-form-dialog";
import { useCategories } from "@/hooks/use-categories";
import type { CategoryDTO } from "@/lib/api-client";

function CategoryGrid({
  type,
  onEdit,
}: {
  type: "income" | "expense";
  onEdit: (c: CategoryDTO) => void;
}) {
  const { data, isLoading, isError, refetch } = useCategories(type);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[70px] w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (isError) {
    return <ErrorState description="Couldn't load categories." onRetry={() => refetch()} />;
  }

  if (!data || data.length === 0) {
    return (
      <EmptyState
        icon={Shapes}
        title={`No ${type} categories yet`}
        description="Create one to start organizing your transactions."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <AnimatePresence initial={false}>
        {data.map((c) => (
          <CategoryCard key={c.id} category={c} onEdit={() => onEdit(c)} />
        ))}
      </AnimatePresence>
    </div>
  );
}

export default function CategoriesPage() {
  const [tab, setTab] = React.useState<"expense" | "income">("expense");
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<CategoryDTO | null>(null);

  function openCreate() {
    setEditing(null);
    setDialogOpen(true);
  }
  function openEdit(c: CategoryDTO) {
    setEditing(c);
    setDialogOpen(true);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Categories</h1>
          <p className="text-sm text-muted-foreground">Organize your income and expenses.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="size-4" />
          New category
        </Button>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as "expense" | "income")}>
        <TabsList>
          <TabsTrigger value="expense">Expense</TabsTrigger>
          <TabsTrigger value="income">Income</TabsTrigger>
        </TabsList>
        <TabsContent value="expense" className="mt-4">
          <CategoryGrid type="expense" onEdit={openEdit} />
        </TabsContent>
        <TabsContent value="income" className="mt-4">
          <CategoryGrid type="income" onEdit={openEdit} />
        </TabsContent>
      </Tabs>

      <CategoryFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        category={editing}
        defaultType={tab}
      />
    </div>
  );
}
