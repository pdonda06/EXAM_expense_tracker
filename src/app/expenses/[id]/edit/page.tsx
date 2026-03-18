"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Expense, ExpenseCategory } from "@/types/expense";
import { useExpenseForm } from "@/hooks/useExpenseForm";
import { useAppDispatch } from "@/store";
import { editExpense } from "@/store/expenseSlice";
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

export default function EditExpensePage() {
  const params = useParams();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [expense, setExpense] = useState<Expense | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadExpense() {
      try {
        const res = await fetch(`/api/expenses/${params.id}`);
        if (res.ok) {
          const data = await res.json();
          setExpense(data);
        }
      } catch {
        // handled below
      } finally {
        setLoading(false);
      }
    }
    loadExpense();
  }, [params.id]);

  if (loading) {
    return (
      <div className="max-w-xl mx-auto animate-pulse space-y-4">
        <div className="h-8 w-48 rounded bg-muted" />
        <div className="h-96 rounded-xl bg-muted" />
      </div>
    );
  }

  if (!expense) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <span className="text-6xl mb-4">🔍</span>
        <h2 className="text-2xl font-bold">Expense not found</h2>
        <Button onClick={() => router.push("/expenses")} className="mt-6">
          Back to Expenses
        </Button>
      </div>
    );
  }

  return (
    <EditExpenseForm
      expense={expense}
      dispatch={dispatch}
      router={router}
      submitting={submitting}
      setSubmitting={setSubmitting}
    />
  );
}

function EditExpenseForm({
  expense,
  dispatch,
  router,
  submitting,
  setSubmitting,
}: {
  expense: Expense;
  dispatch: ReturnType<typeof useAppDispatch>;
  router: ReturnType<typeof useRouter>;
  submitting: boolean;
  setSubmitting: (v: boolean) => void;
}) {
  const { values, handleChange, errors, handleSubmit } = useExpenseForm({
    initialValues: {
      title: expense.title,
      amount: expense.amount,
      category: expense.category,
      date: expense.date,
      note: expense.note || "",
    },
  });

  const onSubmit = () => {
    handleSubmit(async (data) => {
      setSubmitting(true);
      try {
        await dispatch(editExpense({ id: expense.id, data })).unwrap();
        router.push(`/expenses/${expense.id}`);
      } catch {
        alert("Failed to update expense");
      } finally {
        setSubmitting(false);
      }
    });
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Edit Expense</h1>

      <Card>
        <CardHeader>
          <CardTitle>Update Expense Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit-title">Title</Label>
            <Input
              id="edit-title"
              value={values.title}
              onChange={(e) => handleChange("title", e.target.value)}
              placeholder="Expense title"
            />
            {errors.title && (
              <p className="text-sm text-destructive">{errors.title}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-amount">Amount ($)</Label>
            <Input
              id="edit-amount"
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
            <Label htmlFor="edit-category">Category</Label>
            <select
              id="edit-category"
              value={values.category}
              onChange={(e) => handleChange("category", e.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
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
            <Label htmlFor="edit-date">Date</Label>
            <Input
              id="edit-date"
              type="date"
              value={values.date}
              onChange={(e) => handleChange("date", e.target.value)}
            />
            {errors.date && (
              <p className="text-sm text-destructive">{errors.date}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-note">Note (optional)</Label>
            <Input
              id="edit-note"
              value={values.note}
              onChange={(e) => handleChange("note", e.target.value)}
              placeholder="Add a note..."
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              onClick={onSubmit}
              disabled={submitting}
              className="flex-1"
            >
              {submitting ? "Updating..." : "Update Expense"}
            </Button>
            <Button
              variant="outline"
              onClick={() => router.back()}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
