"use client";

import { Card, CardContent } from "@/components/ui/card";

interface SummaryCardProps {
  label: string;
  value: string;
  subLabel?: string;
  trend?: "up" | "down" | "neutral";
  className?: string;
  icon?: string;
}

const trendConfig = {
  up: { icon: "↗", color: "text-rose-500", bg: "bg-rose-50" },
  down: { icon: "↘", color: "text-emerald-500", bg: "bg-emerald-50" },
  neutral: { icon: "→", color: "text-slate-400", bg: "bg-slate-50" },
};

export function SummaryCard({
  label,
  value,
  subLabel,
  trend,
  className = "",
  icon,
}: SummaryCardProps) {
  const trendStyle = trend ? trendConfig[trend] : null;

  return (
    <Card
      className={`relative overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-indigo-100/50 hover:-translate-y-1 group bg-white border-border/50 animate-fade-in-up ${className}`}
    >
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-3">
            <p className="text-sm font-medium text-muted-foreground tracking-wide">
              {label}
            </p>
            <p className="text-3xl font-bold tracking-tight bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text">
              {value}
            </p>
            {subLabel && (
              <p className={`text-sm font-medium ${trendStyle?.color ?? "text-muted-foreground"}`}>
                {subLabel}
              </p>
            )}
          </div>
          <div className="flex flex-col items-end gap-2">
            {icon && (
              <span className="text-2xl opacity-70 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300">
                {icon}
              </span>
            )}
            {trendStyle && (
              <span className={`inline-flex items-center justify-center w-8 h-8 rounded-lg text-sm font-bold ${trendStyle.bg} ${trendStyle.color}`}>
                {trendStyle.icon}
              </span>
            )}
          </div>
        </div>
      </CardContent>
      <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-indigo-500 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </Card>
  );
}
