import { NextRequest, NextResponse } from "next/server";
import { budgets } from "@/lib/data";
import { MonthlyBudget } from "@/types/expense";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const month = searchParams.get("month");

  if (!month) {
    // Return all budgets if no month specified
    return NextResponse.json(budgets);
  }

  const budget = budgets.find((b) => b.month === month);

  if (!budget) {
    return NextResponse.json({ month, amount: 0 });
  }

  return NextResponse.json(budget);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { month, amount } = body;

  if (!month || typeof month !== "string") {
    return NextResponse.json(
      { error: "Month is required (YYYY-MM)" },
      { status: 400 }
    );
  }

  if (typeof amount !== "number" || amount < 0) {
    return NextResponse.json(
      { error: "Amount must be a non-negative number (cents)" },
      { status: 400 }
    );
  }

  const idx = budgets.findIndex((b) => b.month === month);
  const budget: MonthlyBudget = { month, amount };

  if (idx !== -1) {
    budgets[idx] = budget;
  } else {
    budgets.push(budget);
  }

  return NextResponse.json(budget);
}
