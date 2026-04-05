import { cn } from "@/lib/utils";

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  segments: DonutSegment[];
  size?: number;
  strokeWidth?: number;
  centerLabel?: string;
  centerSublabel?: string;
  className?: string;
  showLegend?: boolean;
  legendCols?: 1 | 2;
}

export function DonutChart({
  segments,
  size = 160,
  strokeWidth = 22,
  centerLabel,
  centerSublabel,
  className,
  showLegend = true,
  legendCols = 1,
}: DonutChartProps) {
  const total = segments.reduce((s, d) => s + d.value, 0) || 1;
  const r = size / 2 - strokeWidth / 2 - 2;
  const circumference = 2 * Math.PI * r;
  const cx = size / 2;
  const cy = size / 2;

  let cumulative = 0;
  const arcs = segments.map((seg) => {
    const dash = (seg.value / total) * circumference;
    const gap = circumference - dash;
    const rotation = (cumulative / total) * 360 - 90;
    cumulative += seg.value;
    return { ...seg, dash, gap, rotation };
  });

  return (
    <div className={cn("flex items-center gap-5", className)}>
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="rotate-0"
        >
          {/* Track */}
          <circle
            cx={cx} cy={cy} r={r}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth={strokeWidth}
          />
          {arcs.map((arc, i) => (
            <circle
              key={i}
              cx={cx} cy={cy} r={r}
              fill="none"
              stroke={arc.color}
              strokeWidth={strokeWidth - 1}
              strokeDasharray={`${arc.dash - 2} ${circumference - arc.dash + 2}`}
              strokeLinecap="butt"
              transform={`rotate(${arc.rotation} ${cx} ${cy})`}
              className="transition-all duration-700"
            />
          ))}
        </svg>
        {(centerLabel || centerSublabel) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            {centerLabel && (
              <span className="text-lg font-bold text-slate-800 leading-none">{centerLabel}</span>
            )}
            {centerSublabel && (
              <span className="text-xs text-slate-500 mt-0.5">{centerSublabel}</span>
            )}
          </div>
        )}
      </div>

      {showLegend && (
        <div className={cn("flex-1 min-w-0", legendCols === 2 ? "grid grid-cols-2 gap-x-4 gap-y-2" : "space-y-2")}>
          {segments.map((seg) => (
            <div key={seg.label} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="text-xs text-slate-600 truncate">{seg.label}</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-xs font-semibold text-slate-700">
                  {Math.round((seg.value / total) * 100)}%
                </span>
                <span className="text-xs text-slate-400">({seg.value})</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Mini donut (no legend, for inline use) ──────────────────────────────────
interface MiniDonutProps {
  value: number;
  max?: number;
  color?: string;
  size?: number;
  strokeWidth?: number;
  label?: string;
}

export function MiniDonut({ value, max = 100, color = "#6366f1", size = 48, strokeWidth = 6, label }: MiniDonutProps) {
  const r = size / 2 - strokeWidth / 2;
  const circumference = 2 * Math.PI * r;
  const dash = (value / max) * circumference;
  const cx = size / 2;
  const cy = size / 2;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f1f5f9" strokeWidth={strokeWidth} />
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={`${dash} ${circumference - dash}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cy})`}
        />
      </svg>
      {label && (
        <span className="absolute text-xs font-bold" style={{ color }}>{label}</span>
      )}
    </div>
  );
}

