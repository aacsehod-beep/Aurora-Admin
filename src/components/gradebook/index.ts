// ─── Gradebook Engine — Public API ────────────────────────────────────────
// Import any gradebook component from "@/components/gradebook"

// ── Components ──────────────────────────────────────────────────────────────
export { GradeSummaryCards }    from "./GradeSummaryCards";
export type { GradeSummaryCardsProps } from "./GradeSummaryCards";

export { SubjectBreakdown }     from "./SubjectBreakdown";
export type { SubjectBreakdownProps } from "./SubjectBreakdown";

export { GradebookMatrix }      from "./GradebookMatrix";
export type { GradebookMatrixProps } from "./GradebookMatrix";

export { PerformancePanel }     from "./PerformancePanel";
export type { PerformancePanelProps } from "./PerformancePanel";

// ── Types ────────────────────────────────────────────────────────────────────
export type {
  GradebookRole,
  GradebookAssessmentType,
  GradebookEntry,
  SubjectGrade,
  StudentGradeRow,
  MatrixColumn,
  GradebookSummary,
  TypeAggregate,
  GradebookConfig,
} from "./types";

// ── Utilities ────────────────────────────────────────────────────────────────
export {
  computeSubjectGrade,
  computeGradebookSummary,
  computeTypeAggregates,
} from "./types";
