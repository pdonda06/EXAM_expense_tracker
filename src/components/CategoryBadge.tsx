"use client";

import { ExpenseCategory } from "@/types/expense";

interface CategoryBadgeProps {
  category: ExpenseCategory;
  size?: "sm" | "md";
  className?: string;
}

const categoryConfig: Record<
  ExpenseCategory,
  { emoji: string; label: string; color: string; bg: string }
> = {
  food: { emoji: "🍔", label: "Food", color: "text-orange-700", bg: "bg-orange-100 dark:bg-orange-950" },
  transport: { emoji: "🚗", label: "Transport", color: "text-blue-700", bg: "bg-blue-100 dark:bg-blue-950" },
  housing: { emoji: "🏠", label: "Housing", color: "text-purple-700", bg: "bg-purple-100 dark:bg-purple-950" },
  health: { emoji: "💊", label: "Health", color: "text-red-700", bg: "bg-red-100 dark:bg-red-950" },
  entertainment: { emoji: "🎮", label: "Entertainment", color: "text-pink-700", bg: "bg-pink-100 dark:bg-pink-950" },
  education: { emoji: "📚", label: "Education", color: "text-indigo-700", bg: "bg-indigo-100 dark:bg-indigo-950" },
  shopping: { emoji: "🛍️", label: "Shopping", color: "text-emerald-700", bg: "bg-emerald-100 dark:bg-emerald-950" },
  other: { emoji: "📌", label: "Other", color: "text-gray-700", bg: "bg-gray-100 dark:bg-gray-800" },
};

export function CategoryBadge({ category, size = "md", className = "" }: CategoryBadgeProps) {
  const config = categoryConfig[category];
  const sizeClasses = size === "sm" ? "text-xs px-2 py-0.5" : "text-sm px-3 py-1";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium ${config.bg} ${config.color} ${sizeClasses} ${className}`}
    >
      <span>{config.emoji}</span>
      <span>{config.label}</span>
    </span>
  );
}

export { categoryConfig };
