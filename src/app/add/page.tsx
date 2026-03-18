"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch } from "@/store";
import { createExpense } from "@/store/expenseSlice";
import { useExpenseForm } from "@/hooks/useExpenseForm";
import { ExpenseCategory } from "@/types/expense";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const CATEGORIES: { value: ExpenseCategory; label: string }[] = [
  { value: "food", label: "🍔 Food" },
  { value: "transport", label: "🚗 Transport" },
  { value: "housing", label: "🏠 Housing" },
  { value: "health", label: "💊 Health" },
  { value: "entertainment", label: "🎮 Entertainment" },
  { value: "education", label: "📚 Education" },
  { value: "shopping", label: "🛍️ Shopping" },
  { value: "other", label: "📌 Other" },
];

export default function AddExpensePage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [submitting, setSubmitting] = useState(false);
  const { values, handleChange, errors, handleSubmit, reset } =
    useExpenseForm();

  const onSubmit = () => {
    handleSubmit(async (data) => {
      setSubmitting(true);
      try {
        await dispatch(createExpense(data)).unwrap();
        router.push("/expenses");
      } catch {
        alert("Failed to create expense");
      } finally {
        setSubmitting(false);
      }
    });
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="animate-fade-in-up">
        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
          Add Expense
        </h1>
        <p className="text-muted-foreground mt-1">
          Record a new expense transaction.
        </p>
      </div>

      <Card className="bg-white border-border/50 shadow-sm animate-scale-in">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span>📝</span> Expense Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="add-title">Title</Label>
            <Input
              id="add-title"
              value={values.title}
              onChange={(e) => handleChange("title", e.target.value)}
              placeholder="e.g. Grocery Shopping"
            />
            {errors.title && (
              <p className="text-sm text-destructive">{errors.title}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="add-amount">Amount</Label>
            <Input
              id="add-amount"
              type="number"
              step="0.01"
              min="0.01"
              value={values.amount}
              onChange={(e) => handleChange("amount", e.target.value)}
              placeholder="0.00"
            />
            {errors.amount && (
              <p className="text-sm text-destructive">{errors.amount}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="add-category">Category</Label>
            <select
              id="add-category"
              value={values.category}
              onChange={(e) => handleChange("category", e.target.value)}
              className="flex h-9 w-full rounded-xl border border-input bg-white px-3 py-1 text-sm shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/30 hover:border-indigo-300 cursor-pointer"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="text-sm text-destructive">{errors.category}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="add-date">Date</Label>
            <Input
              id="add-date"
              type="date"
              value={values.date}
              onChange={(e) => handleChange("date", e.target.value)}
            />
            {errors.date && (
              <p className="text-sm text-destructive">{errors.date}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="add-note">Note (optional)</Label>
            <Input
              id="add-note"
              value={values.note}
              onChange={(e) => handleChange("note", e.target.value)}
              placeholder="Add a note..."
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              onClick={onSubmit}
              disabled={submitting}
              className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-md shadow-indigo-200 hover:shadow-lg transition-all duration-300"
            >
              {submitting ? "Creating..." : "✨ Add Expense"}
            </Button>
            <Button
              variant="outline"
              onClick={reset}
              disabled={submitting}
              className="hover:bg-accent transition-colors"
            >
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
