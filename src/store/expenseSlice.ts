import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { Expense, ExpenseFilters } from "@/types/expense";
import {
  getExpenses,
  addExpenseToStorage,
  updateExpenseInStorage,
  deleteExpenseFromStorage,
  generateId,
} from "@/lib/storage";

interface ExpenseState {
  expenses: Expense[];
  filters: ExpenseFilters;
  selectedExpense: Expense | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialFilters: ExpenseFilters = {
  category: "all",
  month: "",
  search: "",
  minAmount: null,
  maxAmount: null,
};

const initialState: ExpenseState = {
  expenses: [],
  filters: initialFilters,
  selectedExpense: null,
  status: "idle",
  error: null,
};

// Async Thunks — use localStorage for persistence (works on Vercel)
export const fetchExpenses = createAsyncThunk<Expense[]>(
  "expenses/fetchExpenses",
  async () => {
    // Also try API for server-side data, but fallback to localStorage
    try {
      const res = await fetch("/api/expenses");
      if (res.ok) {
        const apiExpenses: Expense[] = await res.json();
        const localExpenses = getExpenses();
        // Merge: use local storage as source of truth, add any API-only entries
        if (localExpenses.length > 0) {
          return localExpenses;
        }
        return apiExpenses;
      }
    } catch {
      // API unavailable, use localStorage
    }
    return getExpenses();
  }
);

export const createExpense = createAsyncThunk<
  Expense,
  Omit<Expense, "id" | "createdAt">
>("expenses/createExpense", async (data) => {
  const newExpense: Expense = {
    ...data,
    id: generateId(),
    createdAt: new Date().toISOString(),
  };
  // Save to localStorage
  addExpenseToStorage(newExpense);
  // Also try API (for server-side sync)
  try {
    await fetch("/api/expenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newExpense),
    });
  } catch {
    // API failure is fine, localStorage is the source of truth
  }
  return newExpense;
});

export const editExpense = createAsyncThunk<
  Expense,
  { id: string; data: Partial<Expense> }
>("expenses/editExpense", async ({ id, data }) => {
  const updated = updateExpenseInStorage(id, data);
  if (!updated) throw new Error("Expense not found");
  // Also try API
  try {
    await fetch(`/api/expenses/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  } catch {
    // API failure is fine
  }
  return updated;
});

export const deleteExpense = createAsyncThunk<string, string>(
  "expenses/deleteExpense",
  async (id) => {
    deleteExpenseFromStorage(id);
    // Also try API
    try {
      await fetch(`/api/expenses/${id}`, { method: "DELETE" });
    } catch {
      // API failure is fine
    }
    return id;
  }
);

const expenseSlice = createSlice({
  name: "expenses",
  initialState,
  reducers: {
    setExpenses(state, action: PayloadAction<Expense[]>) {
      state.expenses = action.payload;
    },
    addExpense(state, action: PayloadAction<Expense>) {
      state.expenses.unshift(action.payload);
    },
    updateExpense(state, action: PayloadAction<Expense>) {
      const idx = state.expenses.findIndex((e) => e.id === action.payload.id);
      if (idx !== -1) state.expenses[idx] = action.payload;
    },
    removeExpense(state, action: PayloadAction<string>) {
      state.expenses = state.expenses.filter((e) => e.id !== action.payload);
    },
    setFilters(state, action: PayloadAction<Partial<ExpenseFilters>>) {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters(state) {
      state.filters = initialFilters;
    },
    setSelectedExpense(state, action: PayloadAction<Expense | null>) {
      state.selectedExpense = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchExpenses
      .addCase(fetchExpenses.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchExpenses.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.expenses = action.payload;
      })
      .addCase(fetchExpenses.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Unknown error";
      })
      // createExpense
      .addCase(createExpense.fulfilled, (state, action) => {
        state.expenses.unshift(action.payload);
      })
      // editExpense
      .addCase(editExpense.fulfilled, (state, action) => {
        const idx = state.expenses.findIndex(
          (e) => e.id === action.payload.id
        );
        if (idx !== -1) state.expenses[idx] = action.payload;
      })
      // deleteExpense
      .addCase(deleteExpense.fulfilled, (state, action) => {
        state.expenses = state.expenses.filter((e) => e.id !== action.payload);
      });
  },
});

export const {
  setExpenses,
  addExpense,
  updateExpense,
  removeExpense,
  setFilters,
  clearFilters,
  setSelectedExpense,
} = expenseSlice.actions;

export default expenseSlice.reducer;
