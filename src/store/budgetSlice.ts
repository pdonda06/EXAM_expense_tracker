import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { MonthlyBudget } from "@/types/expense";
import { getBudgets, getBudgetForMonth, setBudgetForMonth } from "@/lib/storage";

interface BudgetState {
  budgets: MonthlyBudget[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: BudgetState = {
  budgets: [],
  status: "idle",
  error: null,
};

// Async Thunks — use localStorage for persistence (works on Vercel)
export const fetchBudget = createAsyncThunk<MonthlyBudget, string>(
  "budget/fetchBudget",
  async (month) => {
    return getBudgetForMonth(month);
  }
);

export const fetchAllBudgets = createAsyncThunk<MonthlyBudget[]>(
  "budget/fetchAllBudgets",
  async () => {
    return getBudgets();
  }
);

export const setBudget = createAsyncThunk<
  MonthlyBudget,
  { month: string; amount: number }
>("budget/setBudget", async ({ month, amount }) => {
  const result = setBudgetForMonth(month, amount);
  // Also try API (for server-side sync)
  try {
    await fetch("/api/budget", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ month, amount }),
    });
  } catch {
    // API failure is fine, localStorage is the source of truth
  }
  return result;
});

const budgetSlice = createSlice({
  name: "budget",
  initialState,
  reducers: {
    setBudgets(state, action: PayloadAction<MonthlyBudget[]>) {
      state.budgets = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBudget.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchBudget.fulfilled, (state, action) => {
        state.status = "succeeded";
        const idx = state.budgets.findIndex(
          (b) => b.month === action.payload.month
        );
        if (idx !== -1) {
          state.budgets[idx] = action.payload;
        } else {
          state.budgets.push(action.payload);
        }
      })
      .addCase(fetchBudget.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Unknown error";
      })
      .addCase(fetchAllBudgets.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.budgets = action.payload;
      })
      .addCase(setBudget.fulfilled, (state, action) => {
        const idx = state.budgets.findIndex(
          (b) => b.month === action.payload.month
        );
        if (idx !== -1) {
          state.budgets[idx] = action.payload;
        } else {
          state.budgets.push(action.payload);
        }
      });
  },
});

export const { setBudgets } = budgetSlice.actions;
export default budgetSlice.reducer;
