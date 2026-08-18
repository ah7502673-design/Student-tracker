"use client";

import { AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Receipt } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardAction } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TransactionRow } from "@/components/transactions/transaction-row";
import { EmptyState } from "@/components/shared/state-views";
import type { TransactionDTO } from "@/lib/api-client";

export function RecentTransactions({
  transactions,
  currency,
  onSelect,
}: {
  transactions: TransactionDTO[];
  currency: string;
  onSelect: (t: TransactionDTO) => void;
}) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="text-base font-semibold text-foreground">Recent transactions</CardTitle>
        <CardAction>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/transactions">View all</Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="pb-5">
        {transactions.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title="No transactions yet"
            description="Add your first income or expense to see it here."
          />
        ) : (
          <div className="flex flex-col divide-y divide-border">
            <AnimatePresence initial={false}>
              {transactions.map((t) => (
                <TransactionRow
                  key={t.id}
                  transaction={t}
                  currency={currency}
                  onClick={() => onSelect(t)}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
