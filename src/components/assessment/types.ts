// ─── Assessment Engine — Shared Types ────────────────────────────────────
// These types are intentionally role-agnostic so every consumer
// (Student, Faculty, Admin) can supply their own data shaped to this contract.

import type { Role } from "@/lib/types";

// ── Status vocabulary (superset of all roles) ──────────────────────────────
export type AssessmentStatus =
  | "upcoming"          // not yet open (student view)
  | "open"              // submission window active (student view)
  | "submitted"         // student submitted, awaiting eval
  | "late"              // submitted after deadline
  | "evaluated"         // graded but not published
  | "published"         // marks visible to student
  | "missed"            // window closed, no submission
  | "draft"             // faculty unpublished draft
  | "pending_approval"  // awaiting HOD/Admin approval
  | "approved";         // approved, not yet run

// ── Assessment type vocabulary ──────────────────────────────────────────────
export type AssessmentType =
  | "quiz"
  | "assignment"
  | "lab"
  | "project"
  | "midterm"
  | "term-test"
  | "presentation"
  | "final";

// ── Role-specific action surface ─────────────────────────────────────────────
export type ViewerRole = Extract<Role, "student" | "faculty" | "admin">;

// ── Core assessment record (role-agnostic) ────────────────────────────────────
export interface AssessmentItem {
  id: string;
  /** Subject identifier for grouping/filtering */
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  /** 1–10 = teaching week; 11 = assessment week */
  weekNumber: number;
  title: string;
  type: AssessmentType;
  maxMarks: number;
  /** Contribution to total internal marks (%) */
  weightage: number;
  dueDate: string;
  submissionWindowOpen: string;
  submissionWindowClose: string;
  instructions?: string;
  status: AssessmentStatus;
  // ── Student fields (optional) ──
  submittedAt?: string;
  fileName?: string;
  marksObtained?: number;
  remarks?: string;
  // ── Faculty / Admin fields (optional) ──
  totalStudents?: number;
  submissionsReceived?: number;
  lateSubmissions?: number;
  evaluatedCount?: number;
  publishedAt?: string;
  createdAt?: string;
}

// ── Callback surface exposed to consumers ────────────────────────────────────
export interface AssessmentActions {
  /** Student: open upload dialog */
  onUpload?: (item: AssessmentItem) => void;
  /** Student / Admin: view submitted work or marks */
  onView?: (item: AssessmentItem) => void;
  /** Faculty / Admin: open edit form */
  onEdit?: (item: AssessmentItem) => void;
  /** Faculty / Admin: delete assessment */
  onDelete?: (item: AssessmentItem) => void;
  /** Faculty: publish marks / push live */
  onPublish?: (item: AssessmentItem) => void;
}

// ── Filter state (controlled externally or via AssessmentList) ────────────────
export interface AssessmentFilter {
  week: number | "all";
  type: AssessmentType | "all";
  subject: string | "all"; // subjectId
  status: AssessmentStatus | "all";
}

export const DEFAULT_FILTER: AssessmentFilter = {
  week: "all",
  type: "all",
  subject: "all",
  status: "all",
};
