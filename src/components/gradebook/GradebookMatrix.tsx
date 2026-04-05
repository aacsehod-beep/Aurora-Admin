// ─── GradebookMatrix ──────────────────────────────────────────────────────
// Multi-student × multi-assessment grid.
//
// • Rows    = students (sticky first column)
// • Columns = assessment column headers (week + type + max) + Total + % + Grade
// • Cells   = colour-coded obtained marks
//
// Used by: Faculty (per-subject), Admin (cross-section reports)
// Can also render a single-row student comparison view.
//
// Supports optional column for editing marks (faculty inline entry).

"use client";

import { useState, useMemo } from "react";
import { ArrowUp, ArrowDown, ChevronsUpDown } from "lucide-react";
import { SectionCard } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { GradeBadge } from "@/components/ui/GradeBadge";
import { cn } from "@/lib/utils";
import { getInitials } from "@/lib/utils";
import type { StudentGradeRow, MatrixColumn, GradebookConfig } from "./types";

// ── Sort types ─────────────────────────────────────────────────────────────
type SortKey = "name" | "percentage" | "grade";
type SortDir = "asc" | "desc";

// ── Mark cell ──────────────────────────────────────────────────────────────
function MarkCell({
  obtained,
  max,
  weakThreshold,
  status,
}: {
  obtained: number | null | undefined;
  max: number;
  weakThreshold: number;
  status?: string;
}) {
  if (obtained === null || status === "missed") {
    return (
      <span className="text-xs font-medium text-red-400" title="Missed">0</span>
    );
  }
  if (obtained === undefined) {
    const label = status === "submitted" || status === "late" ? "⏳" : "—";
    return <span className="text-slate-300 text-xs">{label}</span>;
  }
  const pct = max > 0 ? Math.round((obtained / max) * 100) : 0;
  return (
    <span
      className={cn(
        "font-semibold text-sm tabular-nums",
        pct >= weakThreshold         ? "text-emerald-700" :
        pct >= weakThreshold - 20    ? "text-amber-700"   :
        "text-red-600"
      )}
    >
      {obtained}
    </span>
  );
}

// ── Column type chip ───────────────────────────────────────────────────────
function TypeIndicator({ type }: { type: MatrixColumn["type"] }) {
  const bg: Record<string, string> = {
    quiz:         "bg-indigo-50  text-indigo-500",
    assignment:   "bg-blue-50    text-blue-500",
    lab:          "bg-purple-50  text-purple-500",
    midterm:      "bg-red-50     text-red-500",
    "term-test":  "bg-red-50     text-red-500",
    project:      "bg-orange-50  text-orange-500",
    presentation: "bg-teal-50    text-teal-500",
    final:        "bg-rose-50    text-rose-500",
  };
  return (
    <span className={cn("text-[9px] px-1.5 py-0 rounded font-medium uppercase tracking-wide", bg[type] ?? "bg-slate-50 text-slate-400")}>
      {type.slice(0, 3)}
    </span>
  );
}

// ── Sort header ────────────────────────────────────────────────────────────
function SortableHeader({
  label,
  sortKey,
  active,
  dir,
  onSort,
  className,
}: {
  label: string;
  sortKey: SortKey;
  active: SortKey;
  dir: SortDir;
  onSort: (key: SortKey) => void;
  className?: string;
}) {
  const isActive = active === sortKey;
  return (
    <th
      className={cn(
        "px-4 py-3 text-center text-xs font-semibold text-slate-500 cursor-pointer select-none whitespace-nowrap",
        "hover:text-slate-800 transition-colors",
        isActive && "text-indigo-600",
        className
      )}
      onClick={() => onSort(sortKey)}
    >
      <span className="inline-flex items-center gap-1">
        {label}
        {isActive
          ? dir === "asc" ? <ArrowUp size={11} /> : <ArrowDown size={11} />
          : <ChevronsUpDown size={11} className="opacity-30" />}
      </span>
    </th>
  );
}

// ── Class distribution bar (footer) ────────────────────────────────────────
function ClassStats({ rows, weakThreshold }: { rows: StudentGradeRow[]; weakThreshold: number }) {
  const avg = rows.length > 0
    ? Math.round(rows.reduce((s, r) => s + r.percentage, 0) / rows.length)
    : 0;
  const passing     = rows.filter((r) => r.percentage >= 45).length;
  const weak        = rows.filter((r) => r.percentage > 0 && r.percentage < weakThreshold).length;
  const top         = rows.filter((r) => r.percentage >= 80).length;

  return (
    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-4 flex-wrap text-xs text-slate-500">
      <span>Avg: <strong className="text-slate-700">{avg}%</strong></span>
      <span>Pass: <strong className="text-emerald-700">{passing}/{rows.length}</strong></span>
      <span>Top ({`≥80%`}): <strong className="text-indigo-700">{top}</strong></span>
      {weak > 0 && <span>Needs attention: <strong className="text-amber-700">{weak}</strong></span>}
    </div>
  );
}

// ── Props ──────────────────────────────────────────────────────────────────
export interface GradebookMatrixProps {
  /** Ordered assessment column definitions (left→right). */
  columns: MatrixColumn[];
  /** One row per student. entries[] must match columns[] by index. */
  rows: StudentGradeRow[];
  title?: string;
  subtitle?: string;
  config?: GradebookConfig;
  /** Show class stats summary below the table. Default true. */
  showClassStats?: boolean;
  /** Whether rows can be sorted by clicking headers. Default true. */
  sortable?: boolean;
  /** Optional action slot (e.g. Export button). */
  action?: React.ReactNode;
  className?: string;
}

export function GradebookMatrix({
  columns,
  rows,
  title = "Gradebook",
  subtitle,
  config: userConfig,
  showClassStats = true,
  sortable = true,
  action,
  className,
}: GradebookMatrixProps) {
  const weakThreshold = userConfig?.weakThreshold ?? 70;
  const showProgress  = userConfig?.showProgressBars ?? true;

  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "percentage" || key === "grade" ? "desc" : "asc");
    }
  }

  const sorted = useMemo(() => {
    if (!sortable) return rows;
    return [...rows].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "name")       cmp = a.studentName.localeCompare(b.studentName);
      if (sortKey === "percentage") cmp = a.percentage - b.percentage;
      if (sortKey === "grade")      cmp = a.gradePoint - b.gradePoint;
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [rows, sortKey, sortDir, sortable]);

  return (
    <SectionCard
      title={title}
      subtitle={subtitle}
      action={action}
      className={className}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse" style={{ minWidth: `${280 + columns.length * 64}px` }}>
          {/* ── Column headers ── */}
          <thead>
            <tr className="border-b-2 border-slate-200">
              {/* Student name — sticky */}
              <th className="sticky left-0 z-10 bg-white px-4 py-3 text-left text-xs font-semibold text-slate-500 whitespace-nowrap">
                {sortable ? (
                  <button
                    onClick={() => handleSort("name")}
                    className="inline-flex items-center gap-1 hover:text-slate-800 transition-colors"
                  >
                    Student
                    {sortKey === "name"
                      ? sortDir === "asc" ? <ArrowUp size={10} /> : <ArrowDown size={10} />
                      : <ChevronsUpDown size={10} className="opacity-30" />}
                  </button>
                ) : "Student"}
              </th>

              {/* Assessment columns */}
              {columns.map((col) => (
                <th
                  key={col.assessmentId}
                  className="px-2 py-3 text-center whitespace-nowrap"
                >
                  <div className="flex flex-col items-center gap-0.5">
                    <span className="text-[10px] text-slate-500 font-semibold">
                      {col.weekNumber === 11 ? "E" : `W${col.weekNumber}`}
                    </span>
                    <TypeIndicator type={col.type} />
                    <span className="text-[10px] text-slate-400">/ {col.maxMarks}</span>
                  </div>
                </th>
              ))}

              {/* Totals / summary */}
              <th className="px-3 py-3 text-center text-xs font-semibold text-slate-600 border-l border-slate-100">
                Total
              </th>
              {sortable ? (
                <SortableHeader label="%" sortKey="percentage" active={sortKey} dir={sortDir} onSort={handleSort} className="border-l border-slate-100" />
              ) : (
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 border-l border-slate-100">%</th>
              )}
              {sortable ? (
                <SortableHeader label="Grade" sortKey="grade" active={sortKey} dir={sortDir} onSort={handleSort} />
              ) : (
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500">Grade</th>
              )}
            </tr>
          </thead>

          {/* ── Rows ── */}
          <tbody className="divide-y divide-slate-100">
            {sorted.map((row) => (
              <tr key={row.studentId} className="hover:bg-slate-50 group">
                {/* Student identity — sticky */}
                <td className="sticky left-0 z-10 bg-white group-hover:bg-slate-50 px-4 py-3 transition-colors">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold shrink-0">
                      {getInitials(row.studentName)}
                    </span>
                    <div>
                      <p className="font-medium text-slate-800 text-sm leading-tight">{row.studentName}</p>
                      <p className="text-xs text-slate-400 font-mono">{row.enrollmentNo}</p>
                    </div>
                  </div>
                </td>

                {/* Per-assessment marks */}
                {row.entries.map((entry, idx) => (
                  <td key={entry.id ?? idx} className="px-2 py-3 text-center">
                    <MarkCell
                      obtained={entry.marksObtained as number | null | undefined}
                      max={columns[idx]?.maxMarks ?? entry.maxMarks}
                      weakThreshold={weakThreshold}
                      status={entry.status}
                    />
                  </td>
                ))}

                {/* Total */}
                <td className="px-3 py-3 text-center border-l border-slate-100">
                  <span className="text-sm font-semibold text-slate-700 tabular-nums">
                    {row.totalObtained}/{row.totalMax}
                  </span>
                </td>

                {/* Percentage */}
                <td className="px-4 py-3 border-l border-slate-100">
                  {showProgress ? (
                    <div className="flex items-center gap-2 justify-center">
                      <ProgressBar
                        value={row.percentage}
                        max={100}
                        color={row.percentage >= weakThreshold ? "green" : row.percentage >= 45 ? "indigo" : "red"}
                        size="sm"
                        className="w-14"
                      />
                      <span className="text-xs tabular-nums text-slate-600 w-7">{row.percentage}%</span>
                    </div>
                  ) : (
                    <span className="text-sm tabular-nums font-medium text-slate-700">{row.percentage}%</span>
                  )}
                </td>

                {/* Grade */}
                <td className="px-4 py-3 text-center">
                  <GradeBadge grade={row.grade} />
                </td>
              </tr>
            ))}
          </tbody>

          {/* ── Column averages footer ── */}
          {rows.length > 1 && (
            <tfoot>
              <tr className="border-t-2 border-slate-200 bg-slate-50">
                <td className="sticky left-0 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-500">
                  Class Avg
                </td>
                {columns.map((col, ci) => {
                  const vals = rows
                    .map((r) => r.entries[ci])
                    .filter((e) => typeof e?.marksObtained === "number")
                    .map((e) => e.marksObtained as number);
                  const avg = vals.length > 0 ? Math.round(vals.reduce((s, v) => s + v, 0) / vals.length) : null;
                  return (
                    <td key={col.assessmentId} className="px-2 py-2.5 text-center">
                      {avg !== null ? (
                        <span className="text-xs font-semibold text-slate-600 tabular-nums">{avg}</span>
                      ) : (
                        <span className="text-slate-200 text-xs">—</span>
                      )}
                    </td>
                  );
                })}
                <td className="px-3 py-2.5 text-center border-l border-slate-100">
                  <span className="text-xs font-semibold text-slate-600 tabular-nums">
                    {rows.length > 0
                      ? Math.round(rows.reduce((s, r) => s + r.totalObtained, 0) / rows.length)
                      : "—"}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-center border-l border-slate-100">
                  <span className="text-xs font-semibold text-slate-600 tabular-nums">
                    {rows.length > 0
                      ? Math.round(rows.reduce((s, r) => s + r.percentage, 0) / rows.length)
                      : "—"}%
                  </span>
                </td>
                <td className="px-4 py-2.5" />
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      {/* ── Class stats ── */}
      {showClassStats && <ClassStats rows={rows} weakThreshold={weakThreshold} />}
    </SectionCard>
  );
}
