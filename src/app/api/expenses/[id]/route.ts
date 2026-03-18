import { NextRequest, NextResponse } from "next/server";
import { expenses } from "@/lib/data";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const expense = expenses.find((e) => e.id === id);

  if (!expense) {
    return NextResponse.json({ error: "Expense not found" }, { status: 404 });
  }

  return NextResponse.json(expense);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const idx = expenses.findIndex((e) => e.id === id);

  if (idx === -1) {
    return NextResponse.json({ error: "Expense not found" }, { status: 404 });
  }

  const body = await request.json();
  const updated = { ...expenses[idx], ...body, id }; // Prevent id from being changed
  expenses[idx] = updated;

  return NextResponse.json(updated);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const idx = expenses.findIndex((e) => e.id === id);

  if (idx === -1) {
    return NextResponse.json({ error: "Expense not found" }, { status: 404 });
  }

  expenses.splice(idx, 1);

  return NextResponse.json({ message: "Expense deleted" });
}
