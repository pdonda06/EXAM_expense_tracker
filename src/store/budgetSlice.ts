import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { MonthlyBudget } from "@/types/expense";

interface BudgetState {
  budgets: MonthlyBudget[];
  status: "idle" | "loading" | "succeeded" | "failed";
}

const initialState: BudgetState = {
  budgets: [],
  status: "idle",
};

export const fetchBudget = createAsyncThunk<MonthlyBudget, string>(
  "budget/fetchBudget",
  async (month) => {
    const res = await fetch(`/api/budget?month=${month}`);
    if (!res.ok) throw new Error("Failed to fetch budget");
    const data = await res.json();
    return { month, amount: data.amount } as MonthlyBudget;
  }
);

export const setBudget = createAsyncThunk<
  MonthlyBudget,
  { month: string; amount: number }
>("budget/setBudget", async ({ month, amount }) => {
  const res = await fetch("/api/budget", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ month, amount }),
  });
  if (!res.ok) throw new Error("Failed to set budget");
  return res.json();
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
      .addCase(fetchBudget.rejected, (state) => {
        state.status = "failed";
      })
      .addCase(setBudget.fulfilled, (state, action) => {
        state.status = "succeeded";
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
