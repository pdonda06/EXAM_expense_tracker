"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAppDispatch, useAppSelector } from "@/store";
import { setFilters, clearFilters } from "@/store/expenseSlice";
import { ExpenseCategory } from "@/types/expense";

interface ExpenseFiltersBarProps {
  className?: string;
}

const CATEGORIES: { value: ExpenseCategory | "all"; label: string }[] = [
  { value: "all", label: "All Categories" },
  { value: "food", label: "🍔 Food" },
  { value: "transport", label: "🚗 Transport" },
  { value: "housing", label: "🏠 Housing" },
  { value: "health", label: "💊 Health" },
  { value: "entertainment", label: "🎮 Entertainment" },
  { value: "education", label: "📚 Education" },
  { value: "shopping", label: "🛍️ Shopping" },
  { value: "other", label: "📌 Other" },
];

export function ExpenseFiltersBar({ className = "" }: ExpenseFiltersBarProps) {
  const dispatch = useAppDispatch();
  const filters = useAppSelector((state) => state.expenses.filters);

  const activeFilterCount = [
    filters.category !== "all",
    filters.month !== "",
    filters.search !== "",
    filters.minAmount !== null,
    filters.maxAmount !== null,
  ].filter(Boolean).length;

  return (
    <div
      className={`space-y-4 rounded-xl border bg-card p-4 shadow-sm ${className}`}
    >
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
          Filters
        </h3>
        {activeFilterCount > 0 && (
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">
              {activeFilterCount}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => dispatch(clearFilters())}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              Reset
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Input
          id="filter-search"
          placeholder="Search expenses..."
          value={filters.search}
          onChange={(e) => dispatch(setFilters({ search: e.target.value }))}
          className="w-full"
        />

        <select
          id="filter-category"
          value={filters.category}
          onChange={(e) =>
            dispatch(
              setFilters({
                category: e.target.value as ExpenseCategory | "all",
              })
            )
          }
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </select>

        <Input
          id="filter-month"
          type="month"
          value={filters.month}
          onChange={(e) => dispatch(setFilters({ month: e.target.value }))}
          className="w-full"
        />

        <Input
          id="filter-min-amount"
          type="number"
          placeholder="Min ($)"
          value={filters.minAmount ?? ""}
          onChange={(e) =>
            dispatch(
              setFilters({
                minAmount: e.target.value
                  ? Math.round(parseFloat(e.target.value) * 100)
                  : null,
              })
            )
          }
          className="w-full"
        />

        <Input
          id="filter-max-amount"
          type="number"
          placeholder="Max ($)"
          value={filters.maxAmount ?? ""}
          onChange={(e) =>
            dispatch(
              setFilters({
                maxAmount: e.target.value
                  ? Math.round(parseFloat(e.target.value) * 100)
                  : null,
              })
            )
          }
          className="w-full"
        />
      </div>
    </div>
  );
}
