import { NextRequest, NextResponse } from "next/server";
import { expenses } from "@/lib/data";
import { Expense, ExpenseCategory } from "@/types/expense";
import crypto from "crypto";

const VALID_CATEGORIES: ExpenseCategory[] = [
  "food", "transport", "housing", "health",
  "entertainment", "education", "shopping", "other",
];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const month = searchParams.get("month");
  const search = searchParams.get("search");

  let filtered = [...expenses];

  if (category && category !== "all") {
    filtered = filtered.filter((e) => e.category === category);
  }

  if (month) {
    filtered = filtered.filter((e) => e.date.startsWith(month));
  }

  if (search) {
    const lower = search.toLowerCase();
    filtered = filtered.filter(
      (e) =>
        e.title.toLowerCase().includes(lower) ||
        (e.note && e.note.toLowerCase().includes(lower))
    );
  }

  // Sort by date descending
  filtered.sort((a, b) => b.date.localeCompare(a.date));

  return NextResponse.json(filtered);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { title, amount, category, date, note } = body;

  // Validate
  if (!title || typeof title !== "string" || !title.trim()) {
    return NextResponse.json(
      { error: "Title must not be empty" },
      { status: 400 }
    );
  }

  if (typeof amount !== "number" || amount <= 0 || !Number.isInteger(amount)) {
    return NextResponse.json(
      { error: "Amount must be a positive integer (cents)" },
      { status: 400 }
    );
  }

  if (!VALID_CATEGORIES.includes(category)) {
    return NextResponse.json(
      { error: "Invalid category" },
      { status: 400 }
    );
  }

  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!date || !dateRegex.test(date)) {
    return NextResponse.json(
      { error: "Date must be a valid YYYY-MM-DD string" },
      { status: 400 }
    );
  }

  const newExpense: Expense = {
    id: crypto.randomUUID(),
    title: title.trim(),
    amount,
    category,
    date,
    note: note || undefined,
    createdAt: new Date().toISOString(),
  };

  expenses.unshift(newExpense);

  return NextResponse.json(newExpense, { status: 201 });
}
