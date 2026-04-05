// ─── PerformancePanel ─────────────────────────────────────────────────────
// Visual performance deep-dive panel.
//
// Sections:
//   1. Weak-subject alert banner (if any)
//   2. Subject performance bars (sorted worst → best)
//   3. Assessment-type averages grid (quiz / assignment / lab / …)
//   4. Grade distribution bar (optional, useful for faculty/admin)
//   5. Missed assessments warning (optional, student view)

"use client";

import { AlertTriangle, TrendingUp, TrendingDown, Star } from "lucide-react";
import { SectionCard } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { GradeBadge } from "@/components/ui/GradeBadge";
import { cn } from "@/lib/utils";
import type { SubjectGrade, TypeAggregate, GradebookSummary, GradebookRole } from "./types";

// ── TYPE LABEL MAP ─────────────────────────────────────────────────────────
const TYPE_LABELS: Record<string, string> = {
  quiz:         "Quiz",
  assignment:   "Assignment",
  lab:          "Lab",
  project:      "Project",
  midterm:      "Midterm",
  "term-test":  "Term Test",
  presentation: "Presentation",
  final:        "Final",
};

// ── Grade distribution colour ──────────────────────────────────────────────
const GRADE_BAR_COLOR: Record<string, string> = {
  O:   "bg-emerald-500",
  "A+": "bg-green-500",
  A:   "bg-teal-500",
  "B+": "bg-blue-500",
  B:   "bg-indigo-500",
  C:   "bg-amber-500",
  P:   "bg-orange-500",
  F:   "bg-red-500",
};

// ── Subject bar row ────────────────────────────────────────────────────────
function SubjectBar({
  subject,
  weakThreshold,
  rank,
}: {
  subject: SubjectGrade;
  weakThreshold: number;
  rank: "weak" | "strong" | "ok";
}) {
  return (
    <div className="flex items-center gap-3">
      {/* Subject code label */}
      <div className="w-20 shrink-0">
        <p className="text-xs font-semibold text-slate-700 truncate">{subject.subjectCode}</p>
        <p className="text-[10px] text-slate-400 truncate">{subject.subjectName}</p>
      </div>

      {/* Bar */}
      <div className="flex-1 min-w-0">
        <ProgressBar
          value={subject.percentage}
          max={100}
          color={
            rank === "weak"   ? "red"   :
            rank === "strong" ? "green" :
            subject.percentage >= 70 ? "indigo" : "amber"
          }
          size="sm"
        />
      </div>

      {/* Percentage */}
      <span
        className={cn(
          "text-xs font-semibold tabular-nums w-9 text-right shrink-0",
          rank === "weak"   ? "text-red-600"    :
          rank === "strong" ? "text-emerald-700" :
          "text-slate-700"
        )}
      >
        {subject.percentage}%
      </span>

      {/* Grade circle */}
      <GradeBadge grade={subject.grade} />

      {/* Rank icon */}
      {rank === "weak"   && <TrendingDown size={13} className="text-red-400 shrink-0" />}
      {rank === "strong" && <TrendingUp   size={13} className="text-emerald-500 shrink-0" />}
    </div>
  );
}

// ── Type average card ──────────────────────────────────────────────────────
function TypeAvgCard({ agg }: { agg: TypeAggregate }) {
  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-medium text-slate-600">
          {TYPE_LABELS[agg.type] ?? agg.type}
        </p>
        <Badge
          variant={agg.percentage >= 70 ? "success" : agg.percentage >= 50 ? "info" : "warning"}
          size="sm"
        >
          {agg.grade}
        </Badge>
      </div>
      <ProgressBar
        value={agg.percentage}
        max={100}
        color={agg.percentage >= 70 ? "green" : agg.percentage >= 50 ? "indigo" : "amber"}
        size="sm"
      />
      <div className="flex items-center justify-between mt-1.5 text-xs text-slate-500">
        <span>{agg.count} assessed</span>
        <span className="font-semibold text-slate-700 tabular-nums">{agg.percentage}%</span>
      </div>
    </div>
  );
}

// ── Grade distribution (faculty/admin) ────────────────────────────────────
function GradeDistribution({ rows }: { rows: Array<{ grade: string }> }) {
  if (rows.length === 0) return null;
  const counts: Record<string, number> = {};
  for (const r of rows) counts[r.grade] = (counts[r.grade] ?? 0) + 1;
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);

  return (
    <SectionCard title="Grade Distribution">
      <div className="space-y-2.5">
        {entries.map(([grade, count]) => (
          <div key={grade} className="flex items-center gap-3">
            <GradeBadge grade={grade} />
            <div className="flex-1">
              <div className="h-5 rounded-md overflow-hidden bg-slate-100">
                <div
                  className={cn("h-full rounded-md transition-all", GRADE_BAR_COLOR[grade] ?? "bg-slate-400")}
                  style={{ width: `${Math.round((count / rows.length) * 100)}%` }}
                />
              </div>
            </div>
            <span className="text-xs font-semibold text-slate-600 tabular-nums w-16 text-right">
              {count} ({Math.round((count / rows.length) * 100)}%)
            </span>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

// ── Missed assessments list ────────────────────────────────────────────────
function MissedWarning({ subjects }: { subjects: SubjectGrade[] }) {
  const missed = subjects.flatMap((s) =>
    s.entries
      .filter((e) => e.status === "missed" || e.marksObtained === null)
      .map((e) => ({ ...e, subjectCode: s.subjectCode }))
  );

  if (missed.length === 0) return null;

  return (
    <SectionCard title="Missed Assessments" className="border-red-200">
      <div className="space-y-2">
        {missed.map((e) => (
          <div key={e.id} className="flex items-center gap-3 p-2.5 bg-red-50 border border-red-100 rounded-lg">
            <span className="w-7 h-7 rounded-full bg-red-100 text-red-700 flex items-center justify-center text-xs font-bold shrink-0">
              {e.weekNumber === 11 ? "E" : e.weekNumber}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-slate-800 truncate">{e.assessmentTitle}</p>
              <p className="text-[10px] text-slate-500">{e.subjectCode}</p>
            </div>
            <Badge variant="danger" size="sm">0 / {e.maxMarks}</Badge>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

// ── Props ──────────────────────────────────────────────────────────────────
export interface PerformancePanelProps {
  subjects: SubjectGrade[];
  typeAggregates: TypeAggregate[];
  summary: GradebookSummary;
  role?: GradebookRole;
  /** Rows for grade distribution (faculty/admin). If omitted, hides the chart. */
  classRows?: Array<{ grade: string }>;
  /** Threshold below which a subject is "weak". Default from summary. */
  weakThreshold?: number;
  /** How many of the bottom subjects to highlight as "weak". Default 2. */
  weakHighlightCount?: number;
  /** How many of the top subjects to highlight as "strong". Default 1. */
  strongHighlightCount?: number;
  className?: string;
}

export function PerformancePanel({
  subjects,
  typeAggregates,
  summary,
  role = "student",
  classRows,
  weakThreshold: propThreshold,
  weakHighlightCount = 2,
  strongHighlightCount = 1,
  className,
}: PerformancePanelProps) {
  const wt = propThreshold ?? summary.weakThreshold;

  // Sort subjects worst → best for the bar chart
  const sorted = [...subjects]
    .filter((s) => s.totalMax > 0)
    .sort((a, b) => a.percentage - b.percentage);

  const weakSubjects   = sorted.filter((s) => s.percentage > 0 && s.percentage < wt);
  const strongSubjects = [...sorted].reverse().filter((s) => s.percentage >= 80);

  function rankOf(s: SubjectGrade): "weak" | "strong" | "ok" {
    if (weakSubjects.slice(0, weakHighlightCount).includes(s)) return "weak";
    if (strongSubjects.slice(0, strongHighlightCount).includes(s)) return "strong";
    return "ok";
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* ── 1. Weak subject alert ── */}
      {weakSubjects.length > 0 && (
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          <AlertTriangle size={16} className="text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-800">
              {weakSubjects.length} subject{weakSubjects.length > 1 ? "s" : ""} need{weakSubjects.length === 1 ? "s" : ""} improvement
            </p>
            <p className="text-xs text-amber-700 mt-0.5">
              {weakSubjects.map((s) => s.subjectCode).join(", ")} below {wt}%
            </p>
          </div>
        </div>
      )}

      {/* ── 2. Subject performance bars ── */}
      <SectionCard
        title="Subject Performance"
        subtitle="Sorted by score (lowest first)"
        action={
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 text-xs text-red-500">
              <TrendingDown size={11} /> Needs work
            </span>
            <span className="flex items-center gap-1 text-xs text-emerald-600">
              <TrendingUp size={11} /> Strong
            </span>
          </div>
        }
      >
        <div className="space-y-3">
          {sorted.map((s) => (
            <SubjectBar key={s.subjectId} subject={s} weakThreshold={wt} rank={rankOf(s)} />
          ))}
          {sorted.length === 0 && (
            <p className="text-xs text-slate-400 text-center py-4">No graded subjects yet.</p>
          )}
        </div>
      </SectionCard>

      {/* ── 3. Assessment type averages ── */}
      {typeAggregates.length > 0 && (
        <SectionCard
          title="Performance by Assessment Type"
          subtitle="Average score across all subjects"
        >
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            {typeAggregates.map((agg) => (
              <TypeAvgCard key={agg.type} agg={agg} />
            ))}
          </div>
        </SectionCard>
      )}

      {/* ── 4. Grade distribution (faculty / admin) ── */}
      {classRows && classRows.length > 0 && (
        <GradeDistribution rows={classRows} />
      )}

      {/* ── 5. Missed assessments (student) ── */}
      {role === "student" && <MissedWarning subjects={subjects} />}

      {/* ── 6. Top performer spotlight (faculty/admin) ── */}
      {role !== "student" && strongSubjects.length > 0 && (
        <SectionCard title="Top Performing Areas">
          <div className="flex flex-wrap gap-2">
            {strongSubjects.map((s) => (
              <div key={s.subjectId} className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                <Star size={12} className="text-emerald-500 shrink-0" />
                <span className="text-xs font-medium text-emerald-800">{s.subjectCode}</span>
                <span className="text-xs text-emerald-600">{s.percentage}%</span>
              </div>
            ))}
          </div>
        </SectionCard>
      )}
    </div>
  );
}
