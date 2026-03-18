import { useMemo } from "react";
import { useAppSelector } from "@/store";
import { Expense } from "@/types/expense";

export function useFilteredExpenses(): {
  filteredExpenses: Expense[];
  count: number;
} {
  const expenses = useAppSelector((state) => state.expenses.expenses);
  const filters = useAppSelector((state) => state.expenses.filters);

  const filteredExpenses = useMemo(() => {
    let result = [...expenses];

    if (filters.category !== "all") {
      result = result.filter((e) => e.category === filters.category);
    }

    if (filters.month) {
      result = result.filter((e) => e.date.startsWith(filters.month));
    }

    if (filters.search) {
      const lower = filters.search.toLowerCase();
      result = result.filter(
        (e) =>
          e.title.toLowerCase().includes(lower) ||
          (e.note && e.note.toLowerCase().includes(lower))
      );
    }

    if (filters.minAmount !== null) {
      result = result.filter((e) => e.amount >= (filters.minAmount ?? 0));
    }

    if (filters.maxAmount !== null) {
      result = result.filter((e) => e.amount <= (filters.maxAmount ?? Infinity));
    }

    return result;
  }, [expenses, filters]);

  return { filteredExpenses, count: filteredExpenses.length };
}
