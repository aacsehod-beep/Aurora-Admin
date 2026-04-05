"use client";

import { cn } from "@/lib/utils";

interface AreaChartProps {
  data: number[];
  labels?: string[];
  color?: string;
  height?: number;
  className?: string;
  showDots?: boolean;
  unit?: string;
  showGrid?: boolean;
  yMin?: number;
}

export function AreaChart({
  data,
  labels,
  color = "#6366f1",
  height = 100,
  className,
  showDots = true,
  unit = "",
  showGrid = true,
  yMin,
}: AreaChartProps) {
  if (data.length < 2) return null;
  const W = 400;
  const H = height;
  const PAD = { top: 8, right: 8, bottom: labels ? 0 : 4, left: 4 };
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;

  const dataMax = Math.max(...data);
  const dataMin = yMin !== undefined ? yMin : Math.min(...data);
  const range = dataMax - dataMin || 1;

  const toX = (i: number) => PAD.left + (i / (data.length - 1)) * innerW;
  const toY = (v: number) => PAD.top + innerH - ((v - dataMin) / range) * innerH;

  const pts = data.map((v, i) => ({ x: toX(i), y: toY(v), v }));
  const linePath = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const lastX = pts[pts.length - 1].x;
  const firstX = pts[0].x;
  const baseY = PAD.top + innerH;
  const areaPath = `${linePath} L ${lastX.toFixed(1)} ${baseY} L ${firstX.toFixed(1)} ${baseY} Z`;

  const gradId = `area-grad-${color.replace(/[^a-zA-Z0-9]/g, "")}`;

  const gridLines = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className={cn("select-none", className)}>
      <svg
        width="100%"
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className="overflow-visible"
        style={{ height }}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.22} />
            <stop offset="100%" stopColor={color} stopOpacity={0.01} />
          </linearGradient>
        </defs>

        {showGrid &&
          gridLines.map((t) => {
            const y = PAD.top + (1 - t) * innerH;
            return (
              <line
                key={t}
                x1={PAD.left}
                y1={y}
                x2={PAD.left + innerW}
                y2={y}
                stroke="#e2e8f0"
                strokeWidth="1"
              />
            );
          })}

        <path d={areaPath} fill={`url(#${gradId})`} />
        <path
          d={linePath}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {showDots &&
          pts.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r="3.5" fill="white" stroke={color} strokeWidth="2">
              <title>
                {labels?.[i] ?? `Week ${i + 1}`}: {p.v}
                {unit}
              </title>
            </circle>
          ))}
      </svg>

      {labels && (
        <div className="flex justify-between mt-1 px-1">
          {labels.map((l, i) => (
            <span key={i} className="text-xs text-slate-400">
              {l}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Multi-line area chart ────────────────────────────────────────────────────
export interface LineSeriesData {
  key: string;
  label: string;
  color: string;
  data: number[];
}

interface MultiLineChartProps {
  series: LineSeriesData[];
  labels?: string[];
  height?: number;
  className?: string;
  unit?: string;
  showLegend?: boolean;
}

export function MultiLineChart({
  series,
  labels,
  height = 120,
  className,
  unit = "",
  showLegend = true,
}: MultiLineChartProps) {
  const allVals = series.flatMap((s) => s.data);
  const dataMax = Math.max(...allVals);
  const dataMin = Math.min(...allVals);
  const range = dataMax - dataMin || 1;
  const len = series[0]?.data.length ?? 0;

  const W = 400;
  const H = height;
  const PAD = { top: 8, right: 8, bottom: 0, left: 4 };
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;

  const toX = (i: number) => PAD.left + (i / (len - 1)) * innerW;
  const toY = (v: number) => PAD.top + innerH - ((v - dataMin) / range) * innerH;

  return (
    <div className={cn("select-none", className)}>
      {showLegend && (
        <div className="flex flex-wrap gap-4 mb-3">
          {series.map((s) => (
            <div key={s.key} className="flex items-center gap-1.5">
              <div className="w-3 h-0.5 rounded-full" style={{ backgroundColor: s.color }} />
              <span className="text-xs text-slate-500">{s.label}</span>
            </div>
          ))}
        </div>
      )}
      <svg
        width="100%"
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className="overflow-visible"
        style={{ height }}
      >
        {series.map((s) => {
          const pts = s.data.map((v, i) => ({ x: toX(i), y: toY(v), v }));
          const path = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
          return (
            <path
              key={s.key}
              d={path}
              fill="none"
              stroke={s.color}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        })}
      </svg>
      {labels && (
        <div className="flex justify-between mt-1 px-1">
          {labels.map((l, i) => (
            <span key={i} className="text-xs text-slate-400">
              {l}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
