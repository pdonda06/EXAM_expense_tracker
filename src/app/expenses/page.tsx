"use client";

import { useEffect } from "react";
import { useAppDispatch } from "@/store";
import { fetchExpenses } from "@/store/expenseSlice";
import { ExpenseCard } from "@/components/ExpenseCard";
import { ExpenseFiltersBar } from "@/components/ExpenseFiltersBar";
import { useFilteredExpenses } from "@/hooks/useFilteredExpenses";
import { deleteExpense } from "@/store/expenseSlice";
import { Expense } from "@/types/expense";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ExpensesPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { filteredExpenses, count } = useFilteredExpenses();

  useEffect(() => {
    dispatch(fetchExpenses());
  }, [dispatch]);

  const handleEdit = (expense: Expense) => {
    router.push(`/expenses/${expense.id}/edit`);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this expense?")) {
      await dispatch(deleteExpense(id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between animate-fade-in-up">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            Expenses
          </h1>
          <p className="text-muted-foreground mt-1">
            {count} expense{count !== 1 ? "s" : ""} found
          </p>
        </div>
        <Link href="/add">
          <Button className="gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-md shadow-indigo-200 hover:shadow-lg hover:shadow-indigo-300 transition-all duration-300">
            <span>+</span> Add Expense
          </Button>
        </Link>
      </div>

      <ExpenseFiltersBar />

      <div className="space-y-3">
        {filteredExpenses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center rounded-2xl border border-dashed border-border/60 bg-white animate-scale-in">
            <span className="text-5xl mb-3">📭</span>
            <h3 className="text-lg font-semibold text-foreground/80">No expenses found</h3>
            <p className="text-muted-foreground mt-1 text-sm">
              Try adjusting your filters or add a new expense.
            </p>
          </div>
        ) : (
          filteredExpenses.map((expense, i) => (
            <Link
              key={expense.id}
              href={`/expenses/${expense.id}`}
              className="block"
            >
              <div style={{ animationDelay: `${i * 50}ms` }} className="animate-fade-in-up">
                <ExpenseCard
                  expense={expense}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

