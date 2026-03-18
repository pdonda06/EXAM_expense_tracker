"use client";

import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieLabelRenderProps,
} from "recharts";
import { Expense, ExpenseCategory } from "@/types/expense";
import { useCurrency } from "@/context/CurrencyContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface DashboardChartsProps {
  expenses: Expense[];
  currentMonth: string;
}

const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  food: "#f97316",
  transport: "#3b82f6",
  housing: "#8b5cf6",
  health: "#ef4444",
  entertainment: "#ec4899",
  education: "#6366f1",
  shopping: "#10b981",
  other: "#6b7280",
};

const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  food: "Food",
  transport: "Transport",
  housing: "Housing",
  health: "Health",
  entertainment: "Entertainment",
  education: "Education",
  shopping: "Shopping",
  other: "Other",
};

export function DashboardCharts({
  expenses,
  currentMonth,
}: DashboardChartsProps) {
  const { formatAmount } = useCurrency();

  // Pie chart data: spending by category
  const categoryData = Object.entries(
    expenses
      .filter((e) => e.date.startsWith(currentMonth))
      .reduce(
        (acc, e) => {
          acc[e.category] = (acc[e.category] || 0) + e.amount;
          return acc;
        },
        {} as Record<string, number>
      )
  )
    .map(([category, amount]) => ({
      name: CATEGORY_LABELS[category as ExpenseCategory],
      value: amount,
      category: category as ExpenseCategory,
    }))
    .filter((d) => d.value > 0);

  // Bar chart data: daily spending for current month
  const dailyData: Record<string, number> = {};
  expenses
    .filter((e) => e.date.startsWith(currentMonth))
    .forEach((e) => {
      const day = e.date.split("-")[2];
      dailyData[day] = (dailyData[day] || 0) + e.amount;
    });

  const barData = Object.entries(dailyData)
    .map(([day, amount]) => ({
      day: `Day ${parseInt(day)}`,
      amount,
    }))
    .sort((a, b) => a.day.localeCompare(b.day));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Pie/Donut Chart */}
      <Card className="transition-all duration-300 hover:shadow-lg">
        <CardHeader>
          <CardTitle className="text-lg">Spending by Category</CardTitle>
        </CardHeader>
        <CardContent>
          {categoryData.length === 0 ? (
            <div className="flex h-[300px] items-center justify-center text-muted-foreground">
              No expenses for this month
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                  label={(props: PieLabelRenderProps) => {
                    const name = props.name ?? '';
                    const percent = typeof props.percent === 'number' ? props.percent : 0;
                    return `${name} ${(percent * 100).toFixed(0)}%`;
                  }}
                >
                  {categoryData.map((entry) => (
                    <Cell
                      key={entry.category}
                      fill={CATEGORY_COLORS[entry.category]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatAmount(Number(value ?? 0))}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Bar Chart */}
      <Card className="transition-all duration-300 hover:shadow-lg">
        <CardHeader>
          <CardTitle className="text-lg">Daily Spending</CardTitle>
        </CardHeader>
        <CardContent>
          {barData.length === 0 ? (
            <div className="flex h-[300px] items-center justify-center text-muted-foreground">
              No expenses for this month
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis
                  tick={{ fontSize: 12 }}
                  tickFormatter={(v: number) => formatAmount(v)}
                />
                <Tooltip
                  formatter={(value) => [
                    formatAmount(Number(value ?? 0)),
                    "Spent",
                  ]}
                />
                <Bar
                  dataKey="amount"
                  fill="url(#barGradient)"
                  radius={[4, 4, 0, 0]}
                />
                <defs>
                  <linearGradient
                    id="barGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#8b5cf6" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
