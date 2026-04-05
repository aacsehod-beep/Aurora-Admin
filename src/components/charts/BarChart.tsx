import { cn } from "@/lib/utils";

export interface BarDatum {
  label: string;
  value: number;
  sublabel?: string;
  color?: string;
}

const PALETTE = [
  "bg-indigo-500", "bg-emerald-500", "bg-amber-500",
  "bg-rose-500",   "bg-purple-500",  "bg-sky-500",
  "bg-orange-500", "bg-pink-500",
];

// ─── Horizontal Bar Chart ────────────────────────────────────────────────────
interface HBarProps {
  data: BarDatum[];
  max?: number;
  unit?: string;
  className?: string;
  barHeight?: number;
  showValues?: boolean;
  labelWidth?: number;
}

export function HorizontalBarChart({
  data, max, unit = "", className,
  barHeight = 26, showValues = true, labelWidth = 120,
}: HBarProps) {
  const peak = max ?? Math.max(...data.map((d) => d.value), 1);
  return (
    <div className={cn("space-y-2.5", className)}>
      {data.map((d, i) => {
        const pct = Math.round((d.value / peak) * 100);
        const colorClass = d.color ?? PALETTE[i % PALETTE.length];
        return (
          <div key={d.label} className="flex items-center gap-3">
            <span
              className="text-xs text-slate-600 shrink-0 truncate text-right"
              style={{ width: labelWidth }}
              title={d.label}
            >
              {d.label}
            </span>
            <div
              className="flex-1 bg-slate-100 rounded-full overflow-hidden"
              style={{ height: barHeight }}
            >
              <div
                className={cn("h-full rounded-full flex items-center px-2.5 transition-all duration-500", colorClass)}
                style={{ width: `${Math.max(pct, d.value > 0 ? 6 : 0)}%` }}
              >
                {showValues && pct >= 14 && (
                  <span className="text-xs font-semibold text-white whitespace-nowrap">
                    {d.value}{unit}
                  </span>
                )}
              </div>
            </div>
            {showValues && pct < 14 && (
              <span className="text-xs font-semibold text-slate-600 w-10 shrink-0">
                {d.value}{unit}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Vertical Bar Chart ──────────────────────────────────────────────────────
interface VBarProps {
  data: BarDatum[];
  max?: number;
  unit?: string;
  className?: string;
  barMaxH?: number;
}

export function VerticalBarChart({ data, max, unit = "", className, barMaxH = 120 }: VBarProps) {
  const peak = max ?? Math.max(...data.map((d) => d.value), 1);
  return (
    <div className={cn("flex items-end gap-2 w-full", className)} style={{ height: barMaxH + 48 }}>
      {data.map((d, i) => {
        const h = Math.round((d.value / peak) * barMaxH);
        const colorClass = d.color ?? PALETTE[i % PALETTE.length];
        return (
          <div key={d.label} className="flex-1 flex flex-col items-center gap-1 group cursor-default">
            <span className="text-xs font-semibold text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity">
              {d.value}{unit}
            </span>
            <div className="w-full flex flex-col justify-end" style={{ height: barMaxH }}>
              <div
                className={cn("w-full rounded-t-lg transition-all duration-500", colorClass)}
                style={{ height: h }}
                title={`${d.label}: ${d.value}${unit}`}
              />
            </div>
            <span className="text-xs text-slate-500 text-center leading-tight break-words w-full text-center">
              {d.label}
            </span>
            {d.sublabel && (
              <span className="text-xs text-slate-400">{d.sublabel}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Grouped Bar Chart ───────────────────────────────────────────────────────
export interface GroupedBarSeries {
  key: string;
  label: string;
  color: string;
}

interface GroupedBarProps {
  groups: string[];
  series: GroupedBarSeries[];
  data: Record<string, Record<string, number>>;
  max?: number;
  unit?: string;
  barMaxH?: number;
  className?: string;
}

export function GroupedBarChart({ groups, series, data, max, unit = "", barMaxH = 120, className }: GroupedBarProps) {
  const allValues = groups.flatMap((g) => series.map((s) => data[g]?.[s.key] ?? 0));
  const peak = max ?? Math.max(...allValues, 1);
  return (
    <div className={cn("w-full", className)}>
      <div className="flex items-end gap-4">
        {groups.map((g) => (
          <div key={g} className="flex-1 flex flex-col items-center gap-1">
            <div className="w-full flex items-end gap-0.5" style={{ height: barMaxH }}>
              {series.map((s) => {
                const v = data[g]?.[s.key] ?? 0;
                const h = Math.round((v / peak) * barMaxH);
                return (
                  <div
                    key={s.key}
                    className="flex-1 rounded-t-md transition-all duration-500"
                    style={{ height: h, backgroundColor: s.color }}
                    title={`${g} – ${s.label}: ${v}${unit}`}
                  />
                );
              })}
            </div>
            <span className="text-xs text-slate-500 text-center">{g}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-3 mt-3 pt-3 border-t border-slate-100">
        {series.map((s) => (
          <div key={s.key} className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: s.color }} />
            <span className="text-xs text-slate-600">{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
