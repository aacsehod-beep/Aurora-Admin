// ─── SubjectBreakdown ─────────────────────────────────────────────────────
// Per-subject assessment breakdown table.
//
// One collapsible SectionCard per subject showing:
//   Assessment | Week | Type | Max | Obtained | %bar | [Remarks]
//   ─────────────────────────────────────────────────────────────
//   Subject total row with grade badge
//
// Reusable for student (individual marks) and faculty/admin (single-student
// drilldown or publish-locked read-only view).

"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { SectionCard } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { GradeBadge } from "@/components/ui/GradeBadge";
import { cn } from "@/lib/utils";
import type { SubjectGrade, GradebookEntry, GradebookConfig, GradebookRole } from "./types";

// ── Type colour chip ───────────────────────────────────────────────────────
function TypeChip({ type }: { type: GradebookEntry["type"] }) {
  const styles: Record<string, string> = {
    quiz:         "bg-indigo-100 text-indigo-700",
    assignment:   "bg-blue-100  text-blue-700",
    lab:          "bg-purple-100 text-purple-700",
    project:      "bg-orange-100 text-orange-700",
    midterm:      "bg-red-100    text-red-700",
    "term-test":  "bg-red-100    text-red-700",
    presentation: "bg-teal-100   text-teal-700",
    final:        "bg-rose-100   text-rose-700",
  };
  return (
    <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium capitalize", styles[type] ?? "bg-slate-100 text-slate-600")}>
      {type}
    </span>
  );
}

// ── Week bubble ────────────────────────────────────────────────────────────
function WeekBubble({ weekNumber }: { weekNumber: number }) {
  return (
    <span
      className={cn(
        "w-7 h-7 inline-flex items-center justify-center rounded-full text-xs font-bold shrink-0",
        weekNumber === 11
          ? "bg-orange-100 text-orange-700"
          : "bg-indigo-50 text-indigo-700"
      )}
      title={weekNumber === 11 ? "Assessment Week" : `Week ${weekNumber}`}
    >
      {weekNumber === 11 ? "E" : weekNumber}
    </span>
  );
}

// ── Marks cell ─────────────────────────────────────────────────────────────
function MarksCell({
  entry,
  weakThreshold,
}: {
  entry: GradebookEntry;
  weakThreshold: number;
}) {
  if (typeof entry.marksObtained === "number") {
    const pct = Math.round((entry.marksObtained / entry.maxMarks) * 100);
    return (
      <span
        className={cn(
          "font-bold text-sm tabular-nums",
          pct >= weakThreshold    ? "text-emerald-700" :
          pct >= weakThreshold - 20 ? "text-indigo-700" :
          "text-amber-700"
        )}
      >
        {entry.marksObtained}
      </span>
    );
  }
  if (entry.status === "missed" || entry.marksObtained === null) {
    return <span className="text-xs font-medium text-red-500">0 (Missed)</span>;
  }
  const pendingLabel: Record<string, string> = {
    submitted: "Pending eval",
    late:      "Pending eval",
    open:      "Open",
    upcoming:  "Upcoming",
  };
  return (
    <span className="text-xs text-slate-300 italic">
      {pendingLabel[entry.status] ?? "—"}
    </span>
  );
}

// ── Progress cell ──────────────────────────────────────────────────────────
function ProgressCell({ entry, weakThreshold }: { entry: GradebookEntry; weakThreshold: number }) {
  if (typeof entry.marksObtained !== "number") {
    return <span className="text-xs text-slate-200">—</span>;
  }
  const pct = Math.round((entry.marksObtained / entry.maxMarks) * 100);
  return (
    <div className="flex items-center gap-1.5">
      <ProgressBar
        value={pct}
        max={100}
        color={pct >= weakThreshold ? "green" : pct >= weakThreshold - 20 ? "indigo" : "amber"}
        size="sm"
        className="w-20"
      />
      <span className="text-xs text-slate-500 tabular-nums w-7 text-right">{pct}%</span>
    </div>
  );
}

// ── Single subject table ───────────────────────────────────────────────────
interface SubjectTableProps {
  subject: SubjectGrade;
  config: Required<GradebookConfig>;
  role: GradebookRole;
}

function SubjectTable({ subject, config, role }: SubjectTableProps) {
  const { entries, totalObtained, totalMax, percentage, grade, gradedCount } = subject;
  const wt = config.weakThreshold;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm min-w-[560px]">
        <thead>
          <tr className="border-b border-slate-100">
            <th className="text-left text-xs font-medium text-slate-400 pb-2 pr-3">Assessment</th>
            <th className="text-center text-xs font-medium text-slate-400 pb-2 px-2">Wk</th>
            <th className="text-center text-xs font-medium text-slate-400 pb-2 px-2">Type</th>
            {config.showWeightage && (
              <th className="text-center text-xs font-medium text-slate-400 pb-2 px-2">Wt%</th>
            )}
            <th className="text-center text-xs font-medium text-slate-400 pb-2 px-2">Max</th>
            <th className="text-center text-xs font-medium text-slate-400 pb-2 px-2">Marks</th>
            {config.showProgressBars && (
              <th className="text-left text-xs font-medium text-slate-400 pb-2 px-2 min-w-[120px]">Progress</th>
            )}
            {config.showRemarks && role === "student" && (
              <th className="text-left text-xs font-medium text-slate-400 pb-2 pl-2">Remarks</th>
            )}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-50">
          {entries.map((entry) => (
            <tr
              key={entry.id}
              className={cn(
                "transition-colors",
                entry.status === "missed" ? "bg-red-50/20 opacity-60" : "hover:bg-slate-50"
              )}
            >
              <td className="py-2.5 pr-3 text-slate-800">{entry.assessmentTitle}</td>
              <td className="py-2.5 px-2 text-center">
                <WeekBubble weekNumber={entry.weekNumber} />
              </td>
              <td className="py-2.5 px-2 text-center">
                <TypeChip type={entry.type} />
              </td>
              {config.showWeightage && (
                <td className="py-2.5 px-2 text-center text-xs text-slate-400">
                  {entry.weightage}%
                </td>
              )}
              <td className="py-2.5 px-2 text-center text-xs text-slate-500">{entry.maxMarks}</td>
              <td className="py-2.5 px-2 text-center">
                <MarksCell entry={entry} weakThreshold={wt} />
              </td>
              {config.showProgressBars && (
                <td className="py-2.5 px-2">
                  <ProgressCell entry={entry} weakThreshold={wt} />
                </td>
              )}
              {config.showRemarks && role === "student" && (
                <td className="py-2.5 pl-2 text-xs text-slate-400 italic max-w-[180px] truncate">
                  {entry.remarks ?? "—"}
                </td>
              )}
            </tr>
          ))}
        </tbody>

        {/* ── Subject total row ── */}
        {gradedCount > 0 && (
          <tfoot>
            <tr className="border-t-2 border-slate-200 bg-slate-50/50">
              <td
                colSpan={config.showWeightage ? 4 : 3}
                className="py-2.5 pr-3 text-xs font-semibold text-slate-600"
              >
                Subject Total ({gradedCount} graded)
              </td>
              <td className="py-2.5 px-2 text-center text-xs font-semibold text-slate-600">
                {totalMax}
              </td>
              <td className="py-2.5 px-2 text-center">
                <span
                  className={cn(
                    "text-sm font-bold tabular-nums",
                    percentage >= wt            ? "text-emerald-700" :
                    percentage >= wt - 20       ? "text-indigo-700" :
                    "text-amber-700"
                  )}
                >
                  {totalObtained}
                </span>
              </td>
              {config.showProgressBars && (
                <td className="py-2.5 px-2">
                  <div className="flex items-center gap-1.5">
                    <ProgressBar
                      value={percentage}
                      max={100}
                      color={percentage >= wt ? "green" : percentage >= wt - 20 ? "indigo" : "amber"}
                      size="sm"
                      className="w-20"
                    />
                    <span className="text-xs font-semibold text-slate-600 tabular-nums w-7 text-right">
                      {percentage}%
                    </span>
                  </div>
                </td>
              )}
              {config.showRemarks && role === "student" && (
                <td className="py-2.5 pl-2 text-center">
                  <GradeBadge grade={grade} />
                </td>
              )}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

// ── Public component ───────────────────────────────────────────────────────
export interface SubjectBreakdownProps {
  subjects: SubjectGrade[];
  role?: GradebookRole;
  config?: GradebookConfig;
  /** Allow collapsing individual subject cards. Default true. */
  collapsible?: boolean;
  /** Subject IDs to start collapsed. Default: none. */
  defaultCollapsed?: string[];
  className?: string;
}

const DEFAULT_CONFIG: Required<GradebookConfig> = {
  showRemarks: true,
  showWeightage: false,
  showProgressBars: true,
  weakThreshold: 70,
};

export function SubjectBreakdown({
  subjects,
  role = "student",
  config: userConfig,
  collapsible = true,
  defaultCollapsed = [],
  className,
}: SubjectBreakdownProps) {
  const config = { ...DEFAULT_CONFIG, ...userConfig };
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set(defaultCollapsed));

  function toggle(id: string) {
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  return (
    <div className={cn("space-y-4", className)}>
      {subjects.map((subj) => {
        const isCollapsed = collapsible && collapsed.has(subj.subjectId);
        const gradeAction = subj.gradedCount > 0 ? (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 tabular-nums">{subj.percentage}%</span>
            <GradeBadge grade={subj.grade} />
            {collapsible && (
              <button
                onClick={() => toggle(subj.subjectId)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
                aria-label={isCollapsed ? "Expand" : "Collapse"}
              >
                {isCollapsed ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
              </button>
            )}
          </div>
        ) : collapsible ? (
          <button
            onClick={() => toggle(subj.subjectId)}
            className="text-slate-400 hover:text-slate-600 transition-colors"
          >
            {isCollapsed ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
          </button>
        ) : undefined;

        return (
          <SectionCard
            key={subj.subjectId}
            title={`${subj.subjectName} (${subj.subjectCode})`}
            subtitle={[
              `${subj.credits} cr`,
              subj.subjectType,
              subj.facultyName && `Faculty: ${subj.facultyName}`,
            ]
              .filter(Boolean)
              .join(" · ")}
            action={gradeAction}
          >
            {isCollapsed ? (
              <div className="flex items-center gap-3 text-sm text-slate-400">
                <ProgressBar
                  value={subj.percentage}
                  max={100}
                  color={subj.percentage >= config.weakThreshold ? "green" : "amber"}
                  size="sm"
                  className="flex-1"
                />
                <span className="text-xs tabular-nums text-slate-500 w-8">{subj.percentage}%</span>
                <Badge
                  variant={subj.gradedCount === 0 ? "neutral" : subj.percentage < config.weakThreshold ? "warning" : "success"}
                  size="sm"
                >
                  {subj.gradedCount === 0 ? "No grades yet" : subj.gradeLabel}
                </Badge>
              </div>
            ) : (
              <SubjectTable subject={subj} config={config} role={role} />
            )}
          </SectionCard>
        );
      })}
    </div>
  );
}
