import { Expense, MonthlyBudget } from "@/types/expense";

const EXPENSES_KEY = "expense_tracker_expenses";
const BUDGETS_KEY = "expense_tracker_budgets";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function getExpenses(): Expense[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(EXPENSES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveExpenses(expenses: Expense[]): void {
  if (!isBrowser()) return;
  localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
}

export function addExpenseToStorage(expense: Expense): void {
  const expenses = getExpenses();
  expenses.unshift(expense);
  saveExpenses(expenses);
}

export function updateExpenseInStorage(id: string, data: Partial<Expense>): Expense | null {
  const expenses = getExpenses();
  const idx = expenses.findIndex((e) => e.id === id);
  if (idx === -1) return null;
  expenses[idx] = { ...expenses[idx], ...data };
  saveExpenses(expenses);
  return expenses[idx];
}

export function deleteExpenseFromStorage(id: string): boolean {
  const expenses = getExpenses();
  const filtered = expenses.filter((e) => e.id !== id);
  if (filtered.length === expenses.length) return false;
  saveExpenses(filtered);
  return true;
}

export function getBudgets(): MonthlyBudget[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(BUDGETS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveBudgets(budgets: MonthlyBudget[]): void {
  if (!isBrowser()) return;
  localStorage.setItem(BUDGETS_KEY, JSON.stringify(budgets));
}

export function getBudgetForMonth(month: string): MonthlyBudget {
  const budgets = getBudgets();
  return budgets.find((b) => b.month === month) || { month, amount: 0 };
}

export function setBudgetForMonth(month: string, amount: number): MonthlyBudget {
  const budgets = getBudgets();
  const idx = budgets.findIndex((b) => b.month === month);
  if (idx !== -1) {
    budgets[idx].amount = amount;
  } else {
    budgets.push({ month, amount });
  }
  saveBudgets(budgets);
  return { month, amount };
}

export function generateId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}
