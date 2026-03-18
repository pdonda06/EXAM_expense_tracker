"use client";

import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store";
import { fetchBudget, setBudget } from "@/store/budgetSlice";
import { fetchExpenses } from "@/store/expenseSlice";
import { useCurrency } from "@/context/CurrencyContext";
import { BudgetProgressBar } from "@/components/BudgetProgressBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MonthlyBudget } from "@/types/expense";

export default function BudgetPage() {
  const dispatch = useAppDispatch();
  const { formatAmount } = useCurrency();
  const budgets = useAppSelector((state) => state.budget.budgets);
  const expenses = useAppSelector((state) => state.expenses.expenses);

  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });
  const [budgetAmount, setBudgetAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    dispatch(fetchExpenses());
    // Fetch budgets for current and next few months
    const now = new Date();
    for (let i = -2; i <= 2; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
      const m = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      dispatch(fetchBudget(m));
    }
  }, [dispatch]);

  // When selected month changes, update the input
  useEffect(() => {
    const existing = budgets.find((b) => b.month === selectedMonth);
    if (existing && existing.amount > 0) {
      setBudgetAmount((existing.amount / 100).toString());
    } else {
      setBudgetAmount("");
    }
  }, [selectedMonth, budgets]);

  const handleSetBudget = async () => {
    const amount = parseFloat(budgetAmount);
    if (isNaN(amount) || amount < 0) {
      alert("Please enter a valid amount");
      return;
    }
    setSubmitting(true);
    try {
      await dispatch(
        setBudget({ month: selectedMonth, amount: Math.round(amount * 100) })
      ).unwrap();
    } catch {
      alert("Failed to set budget");
    } finally {
      setSubmitting(false);
    }
  };

  const getSpentForMonth = (month: string): number => {
    return expenses
      .filter((e) => e.date.startsWith(month))
      .reduce((sum, e) => sum + e.amount, 0);
  };

  // Get all months with budgets
  const budgetMonths: (MonthlyBudget & { spent: number })[] = budgets
    .filter((b) => b.amount > 0)
    .map((b) => ({
      ...b,
      spent: getSpentForMonth(b.month),
    }))
    .sort((a, b) => b.month.localeCompare(a.month));

  return (
    <div className="space-y-8">
      <div className="animate-fade-in-up">
        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
          Budget Management
        </h1>
        <p className="text-muted-foreground mt-1">
          Set and manage your monthly spending budgets.
        </p>
      </div>

      {/* Set Budget Form */}
      <Card className="bg-white border-border/50 shadow-sm animate-scale-in">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span>🎯</span> Set Monthly Budget
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="budget-month">Month</Label>
              <Input
                id="budget-month"
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="budget-amount">Budget Amount</Label>
              <Input
                id="budget-amount"
                type="number"
                step="0.01"
                min="0"
                value={budgetAmount}
                onChange={(e) => setBudgetAmount(e.target.value)}
                placeholder="Enter monthly budget"
              />
            </div>
            <div className="flex items-end">
              <Button
                onClick={handleSetBudget}
                disabled={submitting}
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-md shadow-indigo-200 hover:shadow-lg transition-all duration-300"
              >
                {submitting ? "Saving..." : "💾 Set Budget"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Budget Overview */}
      <div className="animate-fade-in-up">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xl">📊</span>
          <h2 className="text-xl font-semibold">Budget Overview</h2>
        </div>
        {budgetMonths.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center rounded-2xl border border-dashed border-border/60 bg-white">
            <span className="text-5xl mb-3">📊</span>
            <h3 className="text-lg font-semibold text-foreground/80">No budgets set</h3>
            <p className="text-muted-foreground mt-1 text-sm">
              Use the form above to set your first monthly budget.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {budgetMonths.map((b) => (
              <Card key={b.month} className="overflow-hidden bg-white border-border/50 shadow-sm hover:shadow-md transition-shadow duration-300">
                <CardContent className="p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-lg font-semibold">
                      {new Date(b.month + "-01").toLocaleDateString("en-US", {
                        month: "long",
                        year: "numeric",
                      })}
                    </h3>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">
                        Spent: <span className="font-medium text-foreground/80">{formatAmount(b.spent)}</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Budget: <span className="font-medium text-foreground/80">{formatAmount(b.amount)}</span>
                      </p>
                    </div>
                  </div>
                  <BudgetProgressBar
                    spent={b.spent}
                    budget={b.amount}
                    month={b.month}
                  />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

