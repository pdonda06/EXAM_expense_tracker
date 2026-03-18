import { useMemo } from "react";
import { useAppSelector } from "@/store";
import { ExpenseCategory, ExpenseSummary } from "@/types/expense";

const ALL_CATEGORIES: ExpenseCategory[] = [
  "food",
  "transport",
  "housing",
  "health",
  "entertainment",
  "education",
  "shopping",
  "other",
];

export function useExpenseSummary(month: string): ExpenseSummary {
  const expenses = useAppSelector((state) => state.expenses.expenses);
  const budgets = useAppSelector((state) => state.budget.budgets);

  return useMemo(() => {
    const monthExpenses = expenses.filter((e) =>
      e.date.startsWith(month)
    );

    const totalSpent = monthExpenses.reduce((sum, e) => sum + e.amount, 0);

    const budget = budgets.find((b) => b.month === month);
    const totalBudget = budget ? budget.amount : 0;
    const remaining = totalBudget - totalSpent;

    const byCategory = ALL_CATEGORIES.reduce(
      (acc, cat) => {
        acc[cat] = monthExpenses
          .filter((e) => e.category === cat)
          .reduce((sum, e) => sum + e.amount, 0);
        return acc;
      },
      {} as Record<ExpenseCategory, number>
    );

    return { totalSpent, totalBudget, remaining, byCategory };
  }, [expenses, budgets, month]);
}
