"use client";

import { Expense } from "@/types/expense";
import { Card, CardContent } from "@/components/ui/card";
import { CategoryBadge, categoryConfig } from "@/components/CategoryBadge";
import { useCurrency } from "@/context/CurrencyContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ExpenseCardProps {
  expense: Expense;
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
  className?: string;
}

const borderGradients: Record<string, string> = {
  food: "from-orange-400 to-amber-500",
  transport: "from-blue-400 to-cyan-500",
  housing: "from-purple-400 to-violet-500",
  health: "from-rose-400 to-red-500",
  entertainment: "from-pink-400 to-fuchsia-500",
  education: "from-indigo-400 to-blue-500",
  shopping: "from-emerald-400 to-teal-500",
  other: "from-gray-400 to-slate-500",
};

export function ExpenseCard({
  expense,
  onEdit,
  onDelete,
  className = "",
}: ExpenseCardProps) {
  const { formatAmount } = useCurrency();
  const config = categoryConfig[expense.category];

  return (
    <Card
      className={`relative overflow-hidden transition-all duration-200 hover:shadow-lg hover:shadow-indigo-100/40 hover:-translate-y-0.5 group bg-white border-border/40 ${className}`}
    >
      {/* Gradient left accent */}
      <div className={`absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b ${borderGradients[expense.category]}`} />

      <CardContent className="flex items-center justify-between p-4 pl-5">
        <div className="flex items-center gap-4 min-w-0 flex-1">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 text-xl flex-shrink-0 group-hover:scale-105 transition-transform duration-200">
            {config.emoji}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold truncate text-foreground/90">{expense.title}</h3>
              <CategoryBadge category={expense.category} size="sm" />
            </div>
            <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
              <span>{new Date(expense.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
              {expense.note && (
                <>
                  <span className="text-border">•</span>
                  <span className="truncate italic">{expense.note}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0 ml-4">
          <span className="text-lg font-bold whitespace-nowrap text-foreground">
            {formatAmount(expense.amount)}
          </span>
          <DropdownMenu>
            <DropdownMenuTrigger
              className="inline-flex items-center justify-center h-8 w-8 rounded-lg text-lg text-muted-foreground hover:bg-accent hover:text-foreground transition-colors opacity-0 group-hover:opacity-100"
            >
              ⋮
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(expense)}>
                ✏️ Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => onDelete(expense.id)}
              >
                🗑️ Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardContent>
    </Card>
  );
}
