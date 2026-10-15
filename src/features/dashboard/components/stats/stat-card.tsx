import React from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { DashboardStat } from "../../types";

export function StatCard({ stat }: { stat: DashboardStat }) {
  const Icon = stat.icon;

  return (
    <div className="p-5 rounded-2xl border border-border/70 bg-card/60 backdrop-blur-md shadow-xs flex flex-col gap-3 transition-colors">
      <div className="flex items-center justify-between text-muted-foreground">
        <span className="text-xs font-medium tracking-wide uppercase">
          {stat.title}
        </span>
        <div className="flex size-8 items-center justify-center rounded-lg bg-muted text-foreground">
          <Icon className="size-4" />
        </div>
      </div>
      <div className="space-y-1">
        <div className="text-2xl font-bold tracking-tight text-foreground">
          {stat.value}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          {stat.trend === "up" ? (
            <TrendingUp className="size-3.5 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <TrendingDown className="size-3.5 text-amber-600 dark:text-amber-400" />
          )}
          <span
            className={
              stat.trend === "up"
                ? "font-medium text-emerald-600 dark:text-emerald-400"
                : "font-medium text-amber-600 dark:text-amber-400"
            }
          >
            {stat.change}
          </span>
        </div>
      </div>
    </div>
  );
}

export default StatCard;
