// ─── Gradebook Engine — Shared Types + Pure Utilities ─────────────────────
// Everything here is framework-free and role-agnostic.
// Consumers map their domain data to these shapes; the UI components
// consume these shapes. No Next.js / React import needed in this file.

import type { Role } from "@/lib/types";
import { getLetterGrade, getPercentage } from "@/lib/utils";

// ── Role surface ─────────────────────────────────────────────────────────
export type GradebookRole = Extract<Role, "student" | "faculty" | "admin">;

// ── Assessment types ──────────────────────────────────────────────────────
export type GradebookAssessmentType =
  | "quiz"
  | "assignment"
  | "lab"
  | "project"
  | "midterm"
  | "term-test"
  | "presentation"
  | "final";

// ── Single assessment entry (one row in the breakdown table) ──────────────
export interface GradebookEntry {
  id: string;
  assessmentTitle: string;
  type: GradebookAssessmentType;
  /** 1–10 = teaching week; 11 = assessment week */
  weekNumber: number;
  maxMarks: number;
  weightage: number;
  /** undefined = not yet graded; null = missed/absent */
  marksObtained?: number | null;
  remarks?: string;
  status:
    | "upcoming"
    | "open"
    | "submitted"
    | "late"
    | "evaluated"
    | "published"
    | "missed"
    | "draft"
    | "pending_approval"
    | "approved";
  submittedAt?: string;
  fileName?: string;
}

// ── Computed subject-level summary ────────────────────────────────────────
export interface SubjectGrade {
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  subjectType: "theory" | "lab" | "project" | "elective";
  credits: number;
  facultyName?: string;
  entries: GradebookEntry[];
  /** Computed from entries where marksObtained is a number */
  totalObtained: number;
  totalMax: number;
  percentage: number;
  grade: string;
  gradePoint: number;
  gradeLabel: string;
  gradedCount: number;
  pendingCount: number;
  missedCount: number;
}

// ── One student's row in a multi-student matrix ───────────────────────────
export interface StudentGradeRow {
  studentId: string;
  studentName: string;
  enrollmentNo: string;
  /** Pre-computed entries (same order as matrix columns) */
  entries: GradebookEntry[];
  totalObtained: number;
  totalMax: number;
  percentage: number;
  grade: string;
  gradePoint: number;
}

// ── Assessment column header in the matrix ────────────────────────────────
export interface MatrixColumn {
  assessmentId: string;
  assessmentTitle: string;
  type: GradebookAssessmentType;
  weekNumber: number;
  maxMarks: number;
  weightage: number;
}

// ── Overall stats across subjects (for summary cards) ─────────────────────
export interface GradebookSummary {
  overallPercentage: number;
  overallGrade: string;
  overallGradePoint: number;
  cgpa?: number;
  attendance?: number;
  subjectCount: number;
  totalAssessments: number;
  gradedAssessments: number;
  missedAssessments: number;
  weakSubjectCount: number;
  /** Threshold below which a subject is "weak". Default 70. */
  weakThreshold: number;
}

// ── Per-type aggregate (for type-average cards) ───────────────────────────
export interface TypeAggregate {
  type: GradebookAssessmentType;
  count: number;
  totalObtained: number;
  totalMax: number;
  percentage: number;
  grade: string;
}

// ── Display configuration ─────────────────────────────────────────────────
export interface GradebookConfig {
  /** Whether to show the Remarks column. Default true for student. */
  showRemarks?: boolean;
  /** Whether to show the Weightage column. Default true. */
  showWeightage?: boolean;
  /** Whether to show inline progress bars. Default true. */
  showProgressBars?: boolean;
  /** Percentage below which a subject/entry is highlighted as weak. Default 70. */
  weakThreshold?: number;
}

// ── Pure computation utilities ────────────────────────────────────────────

/**
 * Compute a SubjectGrade from raw subject metadata + entries.
 */
export function computeSubjectGrade(
  meta: Omit<SubjectGrade, "entries" | "totalObtained" | "totalMax" | "percentage" | "grade" | "gradePoint" | "gradeLabel" | "gradedCount" | "pendingCount" | "missedCount">,
  entries: GradebookEntry[]
): SubjectGrade {
  const graded  = entries.filter((e) => typeof e.marksObtained === "number" && e.marksObtained !== null);
  const missed  = entries.filter((e) => e.status === "missed" || e.marksObtained === null);
  const pending = entries.filter(
    (e) => !graded.includes(e) && !missed.includes(e) && e.status !== "upcoming"
  );

  const totalObtained = graded.reduce((s, e) => s + (e.marksObtained as number), 0);
  const totalMax      = graded.reduce((s, e) => s + e.maxMarks, 0);
  const percentage    = totalMax > 0 ? getPercentage(totalObtained, totalMax) : 0;
  const { grade, gp: gradePoint, label: gradeLabel } = getLetterGrade(percentage);

  return {
    ...meta,
    entries,
    totalObtained,
    totalMax,
    percentage,
    grade,
    gradePoint,
    gradeLabel,
    gradedCount: graded.length,
    pendingCount: pending.length,
    missedCount: missed.length,
  };
}

/**
 * Aggregate multiple SubjectGrades into a GradebookSummary.
 */
export function computeGradebookSummary(
  subjects: SubjectGrade[],
  opts?: { cgpa?: number; attendance?: number; weakThreshold?: number }
): GradebookSummary {
  const threshold = opts?.weakThreshold ?? 70;
  const active    = subjects.filter((s) => s.totalMax > 0);

  const overallPct = active.length > 0
    ? Math.round(active.reduce((acc, s) => acc + s.percentage, 0) / active.length)
    : 0;

  const { grade, gp, label: _label } = getLetterGrade(overallPct);

  const totalAssessments  = subjects.reduce((s, sub) => s + sub.entries.length, 0);
  const gradedAssessments = subjects.reduce((s, sub) => s + sub.gradedCount, 0);
  const missedAssessments = subjects.reduce((s, sub) => s + sub.missedCount, 0);

  return {
    overallPercentage: overallPct,
    overallGrade: grade,
    overallGradePoint: gp,
    cgpa: opts?.cgpa,
    attendance: opts?.attendance,
    subjectCount: subjects.length,
    totalAssessments,
    gradedAssessments,
    missedAssessments,
    weakSubjectCount: active.filter((s) => s.percentage < threshold && s.percentage > 0).length,
    weakThreshold: threshold,
  };
}

/**
 * Aggregate marks by assessment type (quiz, assignment, lab, etc.)
 */
export function computeTypeAggregates(subjects: SubjectGrade[]): TypeAggregate[] {
  const map = new Map<GradebookAssessmentType, { obtained: number; max: number; count: number }>();
  for (const subj of subjects) {
    for (const entry of subj.entries) {
      if (typeof entry.marksObtained !== "number" || entry.marksObtained === null) continue;
      const existing = map.get(entry.type) ?? { obtained: 0, max: 0, count: 0 };
      map.set(entry.type, {
        obtained: existing.obtained + entry.marksObtained,
        max:      existing.max + entry.maxMarks,
        count:    existing.count + 1,
      });
    }
  }
  return Array.from(map.entries())
    .map(([type, { obtained, max, count }]) => {
      const percentage = max > 0 ? getPercentage(obtained, max) : 0;
      const { grade }  = getLetterGrade(percentage);
      return { type, count, totalObtained: obtained, totalMax: max, percentage, grade };
    })
    .sort((a, b) => b.percentage - a.percentage);
}
