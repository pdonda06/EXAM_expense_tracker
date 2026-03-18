import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { Expense, ExpenseFilters } from "@/types/expense";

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

// Async Thunks
export const fetchExpenses = createAsyncThunk<Expense[]>(
  "expenses/fetchExpenses",
  async () => {
    const res = await fetch("/api/expenses");
    if (!res.ok) throw new Error("Failed to fetch expenses");
    return res.json();
  }
);

export const createExpense = createAsyncThunk<
  Expense,
  Omit<Expense, "id" | "createdAt">
>("expenses/createExpense", async (data) => {
  const res = await fetch("/api/expenses", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to create expense");
  }
  return res.json();
});

export const editExpense = createAsyncThunk<
  Expense,
  { id: string; data: Partial<Expense> }
>("expenses/editExpense", async ({ id, data }) => {
  const res = await fetch(`/api/expenses/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to update expense");
  }
  return res.json();
});

export const deleteExpense = createAsyncThunk<string, string>(
  "expenses/deleteExpense",
  async (id) => {
    const res = await fetch(`/api/expenses/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Failed to delete expense");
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
