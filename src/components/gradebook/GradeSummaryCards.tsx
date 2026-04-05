// ─── GradeSummaryCards ────────────────────────────────────────────────────
// A row of 2–4 summary metric cards.
// Works for student (personal summary), faculty (class summary), or admin.

import { TrendingUp, TrendingDown, Minus, Award, BookOpen, ClipboardCheck, AlertTriangle } from "lucide-react";
import { GradeBadge } from "@/components/ui/GradeBadge";
import { cn } from "@/lib/utils";
import type { GradebookSummary, GradebookRole } from "./types";

// ── Shared mini card ───────────────────────────────────────────────────────
function MetricCard({
  label,
  value,
  sub,
  icon,
  accent,
  className,
}: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  icon?: React.ReactNode;
  accent?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border p-4 flex flex-col justify-between gap-2 min-h-[88px]",
        accent ?? "bg-white border-slate-200",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <p className={cn("text-xs font-medium", accent ? "opacity-70 text-current" : "text-slate-500")}>
          {label}
        </p>
        {icon && (
          <span className={cn("opacity-60", accent ? "text-current" : "text-slate-400")}>
            {icon}
          </span>
        )}
      </div>
      <div>
        <div className={cn("text-3xl font-bold leading-none", accent ? "text-current" : "text-slate-800")}>
          {value}
        </div>
        {sub && (
          <div className={cn("text-xs mt-1", accent ? "opacity-60 text-current" : "text-slate-400")}>
            {sub}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Trend helper ──────────────────────────────────────────────────────────
function Trend({ value, label }: { value?: number; label?: string }) {
  if (value === undefined && !label) return null;
  const sign = value !== undefined ? (value > 0 ? "up" : value < 0 ? "down" : "neutral") : "neutral";
  return (
    <span className="flex items-center gap-1 text-xs">
      {sign === "up"      && <TrendingUp  size={10} className="text-emerald-500" />}
      {sign === "down"    && <TrendingDown size={10} className="text-red-500" />}
      {sign === "neutral" && <Minus       size={10} className="text-slate-400" />}
      <span className={sign === "up" ? "text-emerald-600" : sign === "down" ? "text-red-600" : "text-slate-400"}>
        {label ?? (value !== undefined ? `${value > 0 ? "+" : ""}${value} this term` : "")}
      </span>
    </span>
  );
}

// ── Props ──────────────────────────────────────────────────────────────────
export interface GradeSummaryCardsProps {
  summary: GradebookSummary;
  role?: GradebookRole;
  /** Optional CGPA trend delta (e.g. +0.2 vs last term). */
  cgpaTrend?: number;
  /** Optional label override for the attendance card. */
  attendanceLabel?: string;
  /** Extra cards injected at end (e.g. "Rank" for admin). */
  extraCards?: React.ReactNode;
  className?: string;
}

export function GradeSummaryCards({
  summary,
  role = "student",
  cgpaTrend,
  attendanceLabel,
  extraCards,
  className,
}: GradeSummaryCardsProps) {
  const {
    overallPercentage,
    overallGrade,
    cgpa,
    attendance,
    subjectCount,
    gradedAssessments,
    totalAssessments,
    missedAssessments,
    weakSubjectCount,
  } = summary;

  return (
    <div className={cn("grid gap-3", className)}>
      {/* ── Span-2 hero card (overall %) ── */}
      <div className="col-span-2 bg-gradient-to-br from-indigo-600 to-violet-700 text-white rounded-xl p-5 flex items-center justify-between">
        <div>
          <p className="text-xs opacity-70 mb-1">
            {role === "student" ? "Overall Performance" : role === "faculty" ? "Class Average" : "Overall Score"}
          </p>
          <div className="flex items-end gap-3">
            <span className="text-5xl font-bold leading-none">{overallPercentage}%</span>
            <GradeBadge grade={overallGrade} className="bg-white/20 text-white border-white/30 mb-0.5" />
          </div>
          <p className="text-xs opacity-60 mt-1.5">
            {gradedAssessments}/{totalAssessments} assessments graded
            {missedAssessments > 0 && ` · ${missedAssessments} missed`}
          </p>
        </div>
        <Award size={40} className="opacity-20" />
      </div>

      {/* ── CGPA (student / admin) ── */}
      {role !== "faculty" && cgpa !== undefined && (
        <MetricCard
          label="CGPA"
          value={cgpa.toFixed(2)}
          sub={<Trend value={cgpaTrend} label={cgpaTrend ? `${cgpaTrend > 0 ? "+" : ""}${cgpaTrend} this term` : undefined} />}
          icon={<TrendingUp size={15} />}
          accent="bg-sky-50 border-sky-200 text-sky-800"
        />
      )}

      {/* ── Attendance (student) ── */}
      {attendance !== undefined && (
        <MetricCard
          label={attendanceLabel ?? "Attendance"}
          value={`${attendance}%`}
          sub={attendance >= 75 ? "Above minimum" : <span className="text-red-500">Below 75% minimum</span>}
          icon={<ClipboardCheck size={15} />}
          accent={attendance >= 75
            ? "bg-emerald-50 border-emerald-200 text-emerald-800"
            : "bg-red-50 border-red-200 text-red-800"}
        />
      )}

      {/* ── Subjects ── */}
      <MetricCard
        label="Subjects"
        value={subjectCount}
        sub={`${gradedAssessments} assessments graded`}
        icon={<BookOpen size={15} />}
      />

      {/* ── Weak subjects alert ── */}
      {weakSubjectCount > 0 && (
        <MetricCard
          label="Needs Attention"
          value={weakSubjectCount}
          sub={`Subject${weakSubjectCount > 1 ? "s" : ""} below ${summary.weakThreshold}%`}
          icon={<AlertTriangle size={15} />}
          accent="bg-amber-50 border-amber-200 text-amber-800"
        />
      )}

      {extraCards}
    </div>
  );
}
