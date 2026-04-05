// ─── WeekTabs ─────────────────────────────────────────────────────────────
// Reusable week-based tab bar.
// • Renders W1–W10 teaching weeks + an optional "Assessment Wk" (week 11).
// • Highlights current week with an indigo ring.
// • Shows an amber dot on weeks that have at least one "open" assessment.

import { cn } from "@/lib/utils";
import type { AssessmentItem } from "./types";

interface WeekTabsProps {
  /** Active week number (1–10, or 11 for assessment week). */
  activeWeek: number;
  onChange: (week: number) => void;
  /** Assessments used to calculate per-week open-count dots. */
  items?: AssessmentItem[];
  /** Current academic week — receives an indigo ring indicator. */
  currentWeek?: number;
  /** Whether to render the Assessment Week (11) tab. Default true. */
  showAssessmentWeek?: boolean;
  /** Override the label shown for week 11. Default "Assess. Wk". */
  assessmentWeekLabel?: string;
  /** Total teaching weeks. Default 10. */
  totalWeeks?: number;
  className?: string;
}

const TEACHING_WEEKS = 10;

export function WeekTabs({
  activeWeek,
  onChange,
  items = [],
  currentWeek,
  showAssessmentWeek = true,
  assessmentWeekLabel = "Assess. Wk",
  totalWeeks = TEACHING_WEEKS,
  className,
}: WeekTabsProps) {
  // Build the week list
  const weeks = Array.from({ length: totalWeeks }, (_, i) => ({
    num: i + 1,
    label: `W${i + 1}`,
    isAssessment: false,
  }));
  if (showAssessmentWeek) {
    weeks.push({ num: 11, label: assessmentWeekLabel, isAssessment: true });
  }

  // Which weeks have at least one open assessment?
  const openWeeks = new Set(
    items.filter((a) => a.status === "open").map((a) => a.weekNumber)
  );

  return (
    <div
      role="tablist"
      aria-label="Assessment week tabs"
      className={cn(
        "flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5",
        className
      )}
    >
      {weeks.map(({ num, label, isAssessment }) => {
        const isActive  = activeWeek === num;
        const isCurrent = currentWeek !== undefined && currentWeek === num;
        const hasOpen   = openWeeks.has(num);

        return (
          <button
            key={num}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(num)}
            className={cn(
              "relative shrink-0 rounded-lg border text-xs font-medium transition-colors",
              isAssessment ? "px-3 py-1.5" : "w-10 py-1.5 text-center",
              isActive
                ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                : isCurrent
                ? "bg-indigo-50 text-indigo-700 border-indigo-300"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-800"
            )}
          >
            {label}

            {/* Dot: active open assessment this week */}
            {hasOpen && !isActive && (
              <span
                aria-hidden
                className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-400 border border-white"
              />
            )}

            {/* Current-week ring (only when not active) */}
            {isCurrent && !isActive && (
              <span
                aria-hidden
                className="absolute inset-0 rounded-lg ring-2 ring-indigo-400 ring-offset-0 pointer-events-none"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
