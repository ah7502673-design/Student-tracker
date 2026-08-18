"use client";

import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Wallet } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { CountUp } from "@/components/shared/count-up";
import { cn } from "@/lib/utils";

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.35, ease: "easeOut" },
  }),
};

export function SummaryCards({
  income,
  expense,
  balance,
  currency,
}: {
  income: number;
  expense: number;
  balance: number;
  currency: string;
}) {
  const cards = [
    {
      label: "Income this month",
      value: income,
      icon: ArrowUpRight,
      accent: "text-income bg-income/10",
    },
    {
      label: "Expenses this month",
      value: expense,
      icon: ArrowDownRight,
      accent: "text-expense bg-expense/10",
    },
    {
      label: "Balance",
      value: balance,
      icon: Wallet,
      accent: "text-primary bg-primary/10",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {cards.map((card, i) => (
        <motion.div key={card.label} custom={i} initial="hidden" animate="show" variants={cardVariants}>
          <Card className="overflow-hidden">
            <CardContent className="flex items-center justify-between py-5">
              <div>
                <p className="text-sm text-muted-foreground">{card.label}</p>
                <CountUp
                  value={card.value}
                  currency={currency}
                  className={cn(
                    "mt-1 block text-2xl font-semibold tabular-nums",
                    card.label === "Balance" && card.value < 0 && "text-expense"
                  )}
                />
              </div>
              <span className={cn("flex size-11 items-center justify-center rounded-full", card.accent)}>
                <card.icon className="size-5" />
              </span>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
