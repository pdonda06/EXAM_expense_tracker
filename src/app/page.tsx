"use client";

import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store";
import { fetchExpenses } from "@/store/expenseSlice";
import { fetchBudget } from "@/store/budgetSlice";
import { useExpenseSummary } from "@/hooks/useExpenseSummary";
import { useCurrency } from "@/context/CurrencyContext";
import { SummaryCard } from "@/components/SummaryCard";
import { BudgetProgressBar } from "@/components/BudgetProgressBar";
import { ExpenseCard } from "@/components/ExpenseCard";
import dynamic from "next/dynamic";

const DashboardCharts = dynamic(
  () => import("@/components/DashboardCharts").then((mod) => ({ default: mod.DashboardCharts })),
  {
    ssr: false,
    loading: () => (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="h-[380px] rounded-xl bg-muted animate-pulse" />
        <div className="h-[380px] rounded-xl bg-muted animate-pulse" />
      </div>
    ),
  }
);
import { Expense } from "@/types/expense";
import { useRouter } from "next/navigation";
import { deleteExpense } from "@/store/expenseSlice";

function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const expenses = useAppSelector((state) => state.expenses.expenses);
  const status = useAppSelector((state) => state.expenses.status);
  const [currentMonth] = useState(getCurrentMonth());
  const summary = useExpenseSummary(currentMonth);
  const { formatAmount } = useCurrency();

  useEffect(() => {
    dispatch(fetchExpenses());
    dispatch(fetchBudget(currentMonth));
  }, [dispatch, currentMonth]);

  const monthExpenses = expenses.filter((e) =>
    e.date.startsWith(currentMonth)
  );
  const daysInMonth = new Date(
    parseInt(currentMonth.split("-")[0]),
    parseInt(currentMonth.split("-")[1]),
    0
  ).getDate();
  const avgPerDay =
    monthExpenses.length > 0
      ? Math.round(summary.totalSpent / daysInMonth)
      : 0;

  const recentExpenses = [...expenses]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  const handleEdit = (expense: Expense) => {
    router.push(`/expenses/${expense.id}/edit`);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this expense?")) {
      await dispatch(deleteExpense(id));
    }
  };

  if (status === "loading" || status === "idle") {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-48 rounded-lg bg-muted" />
        <div className="h-5 w-72 rounded bg-muted" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 rounded-xl bg-muted" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-[380px] rounded-xl bg-muted" />
          <div className="h-[380px] rounded-xl bg-muted" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="animate-fade-in-up">
        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
          Dashboard
        </h1>
        <p className="text-muted-foreground mt-1">
          Welcome back! Here&apos;s your financial overview for{" "}
          <span className="font-semibold text-foreground/80">
            {new Date(currentMonth + "-01").toLocaleDateString("en-US", {
              month: "long",
              year: "numeric",
            })}
          </span>
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          label="Total Spent"
          value={formatAmount(summary.totalSpent)}
          subLabel={`${monthExpenses.length} transactions`}
          trend="up"
          icon="💸"
        />
        <SummaryCard
          label="Monthly Budget"
          value={formatAmount(summary.totalBudget)}
          subLabel={summary.totalBudget > 0 ? "Budget set" : "No budget set"}
          trend="neutral"
          icon="🎯"
        />
        <SummaryCard
          label="Remaining"
          value={formatAmount(Math.max(summary.remaining, 0))}
          subLabel={
            summary.remaining < 0
              ? `Over budget by ${formatAmount(Math.abs(summary.remaining))}`
              : "Under budget"
          }
          trend={summary.remaining >= 0 ? "down" : "up"}
          icon="💰"
        />
        <SummaryCard
          label="Avg per Day"
          value={formatAmount(avgPerDay)}
          subLabel={`Over ${daysInMonth} days`}
          trend="neutral"
          icon="📅"
        />
      </div>

      {/* Budget Progress */}
      {summary.totalBudget > 0 && (
        <div className="animate-fade-in-up">
          <BudgetProgressBar
            spent={summary.totalSpent}
            budget={summary.totalBudget}
            month={currentMonth}
          />
        </div>
      )}

      {/* Charts */}
      <div className="animate-fade-in-up">
        <DashboardCharts expenses={expenses} currentMonth={currentMonth} />
      </div>

      {/* Recent Expenses */}
      <div className="animate-fade-in-up">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xl">🕐</span>
          <h2 className="text-xl font-semibold">Recent Expenses</h2>
        </div>
        {recentExpenses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center rounded-2xl border border-dashed border-border/60 bg-white">
            <span className="text-5xl mb-3">📭</span>
            <h3 className="text-lg font-semibold text-foreground/80">No expenses yet</h3>
            <p className="text-muted-foreground mt-1 text-sm">
              Start tracking by adding your first expense.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentExpenses.map((expense, i) => (
              <div key={expense.id} style={{ animationDelay: `${i * 80}ms` }} className="animate-fade-in-up">
                <ExpenseCard
                  expense={expense}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

