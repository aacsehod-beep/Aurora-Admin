import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  change?: string;
  trend?: "up" | "down" | "neutral";
  icon: React.ReactNode;
  className?: string;
}

export function StatCard({ label, value, change, trend, icon, className }: StatCardProps) {
  return (
    <div className={cn("bg-white rounded-xl border border-slate-200 p-5 flex items-start gap-4", className)}>
      <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 shrink-0">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold text-slate-800 mt-0.5">{value}</p>
        {change && (
          <div className={cn("flex items-center gap-1 mt-1 text-xs font-medium", {
            "text-green-600": trend === "up",
            "text-red-500": trend === "down",
            "text-slate-400": trend === "neutral" || !trend,
          })}>
            {trend === "up" && <TrendingUp className="w-3 h-3" />}
            {trend === "down" && <TrendingDown className="w-3 h-3" />}
            {trend === "neutral" && <Minus className="w-3 h-3" />}
            {change}
          </div>
        )}
      </div>
    </div>
  );
}
