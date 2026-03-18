"use client";

import { useCurrency } from "@/context/CurrencyContext";

interface BudgetProgressBarProps {
  spent: number; // in cents
  budget: number; // in cents
  month: string;
  className?: string;
}

export function BudgetProgressBar({
  spent,
  budget,
  month,
  className = "",
}: BudgetProgressBarProps) {
  const { formatAmount } = useCurrency();

  const percentage = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
  const overBudget = spent > budget && budget > 0;

  const barColor =
    percentage < 70
      ? "bg-emerald-500"
      : percentage < 90
        ? "bg-yellow-500"
        : "bg-red-500";

  const bgColor =
    percentage < 70
      ? "bg-emerald-100 dark:bg-emerald-950"
      : percentage < 90
        ? "bg-yellow-100 dark:bg-yellow-950"
        : "bg-red-100 dark:bg-red-950";

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-muted-foreground">
          Budget for {month}
        </span>
        <span className="font-semibold">
          {formatAmount(spent)} / {formatAmount(budget)}
        </span>
      </div>
      <div className={`h-3 w-full overflow-hidden rounded-full ${bgColor}`}>
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${barColor}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{percentage.toFixed(1)}% used</span>
        {overBudget ? (
          <span className="font-semibold text-red-500">
            Over budget by {formatAmount(spent - budget)}
          </span>
        ) : (
          <span>{formatAmount(budget - spent)} remaining</span>
        )}
      </div>
    </div>
  );
}
