import { cn } from "@/lib/utils";
import { getPercentage } from "@/lib/utils";

interface ProgressBarProps {
  value: number;
  max?: number;
  className?: string;
  color?: "indigo" | "green" | "amber" | "red";
  showLabel?: boolean;
  size?: "sm" | "md";
}

const COLOR_MAP = {
  indigo: "bg-indigo-500",
  green: "bg-green-500",
  amber: "bg-amber-500",
  red: "bg-red-500",
};

export function ProgressBar({
  value,
  max = 100,
  className,
  color = "indigo",
  showLabel = false,
  size = "md",
}: ProgressBarProps) {
  const pct = getPercentage(value, max);
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className={cn("flex-1 bg-slate-200 rounded-full overflow-hidden", size === "sm" ? "h-1.5" : "h-2")}>
        <div
          className={cn("h-full rounded-full transition-all duration-300", COLOR_MAP[color])}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && <span className="text-xs text-slate-500 tabular-nums w-8 shrink-0">{pct}%</span>}
    </div>
  );
}

interface WeekProgressProps {
  currentWeek: number;
  totalWeeks?: number;
}

export function WeekProgress({ currentWeek, totalWeeks = 10 }: WeekProgressProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>Week {currentWeek} of {totalWeeks}</span>
        <span>{Math.round((currentWeek / totalWeeks) * 100)}% complete</span>
      </div>
      <div className="flex gap-1">
        {Array.from({ length: totalWeeks }, (_, i) => (
          <div
            key={i}
            className={cn(
              "h-2 flex-1 rounded-sm",
              i < currentWeek ? "bg-indigo-500" : "bg-slate-200",
              i === currentWeek - 1 && "bg-indigo-600 ring-1 ring-indigo-400"
            )}
          />
        ))}
      </div>
    </div>
  );
}
