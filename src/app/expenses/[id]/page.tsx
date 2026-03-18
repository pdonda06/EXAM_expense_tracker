"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Expense } from "@/types/expense";
import { useCurrency } from "@/context/CurrencyContext";
import { CategoryBadge } from "@/components/CategoryBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export default function ExpenseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { formatAmount } = useCurrency();
  const [expense, setExpense] = useState<Expense | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadExpense() {
      try {
        const res = await fetch(`/api/expenses/${params.id}`);
        if (!res.ok) {
          if (res.status === 404) {
            setError("Expense not found");
          } else {
            setError("Failed to load expense");
          }
          return;
        }
        const data = await res.json();
        setExpense(data);
      } catch {
        setError("Failed to load expense");
      } finally {
        setLoading(false);
      }
    }
    loadExpense();
  }, [params.id]);

  const handleDelete = async () => {
    if (!expense) return;
    if (!confirm("Are you sure you want to delete this expense?")) return;
    try {
      await fetch(`/api/expenses/${expense.id}`, { method: "DELETE" });
      router.push("/expenses");
    } catch {
      alert("Failed to delete expense");
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto animate-pulse space-y-4">
        <div className="h-8 w-48 rounded bg-muted" />
        <div className="h-64 rounded-xl bg-muted" />
      </div>
    );
  }

  if (error || !expense) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <span className="text-6xl mb-4">🔍</span>
        <h2 className="text-2xl font-bold">{error || "Expense not found"}</h2>
        <Link href="/expenses">
          <Button className="mt-6">Back to Expenses</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Expense Detail</h1>
        <div className="flex gap-2">
          <Link href={`/expenses/${expense.id}/edit`}>
            <Button variant="outline">✏️ Edit</Button>
          </Link>
          <Button variant="destructive" onClick={handleDelete}>
            🗑️ Delete
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-primary/5 to-primary/10">
          <CardTitle className="flex items-center justify-between">
            <span className="text-2xl">{expense.title}</span>
            <span className="text-3xl font-bold">
              {formatAmount(expense.amount)}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Category</p>
              <div className="mt-1">
                <CategoryBadge category={expense.category} />
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Date</p>
              <p className="mt-1 font-medium">
                {new Date(expense.date).toLocaleDateString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
            {expense.note && (
              <div className="col-span-2">
                <p className="text-sm text-muted-foreground">Note</p>
                <p className="mt-1">{expense.note}</p>
              </div>
            )}
            <div className="col-span-2">
              <p className="text-sm text-muted-foreground">Created At</p>
              <p className="mt-1 text-sm">
                {new Date(expense.createdAt).toLocaleString()}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Link href="/expenses" className="block">
        <Button variant="ghost" className="gap-2">
          ← Back to Expenses
        </Button>
      </Link>
    </div>
  );
}
