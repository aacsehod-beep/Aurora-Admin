// ─── Roles ───────────────────────────────────────────────────────────────────
export type Role = "admin" | "dean" | "hod" | "faculty" | "student";

// ─── Academic Hierarchy ───────────────────────────────────────────────────────
export interface School {
  id: string;
  name: string;
  code: string;
  deanId?: string;
}

export interface Department {
  id: string;
  schoolId: string;
  name: string;
  code: string;
  hodId?: string;
}

export interface Program {
  id: string;
  departmentId: string;
  name: string;
  code: string;
  duration: number; // years
  type: "undergraduate" | "postgraduate" | "diploma" | "certificate";
}

export interface Section {
  id: string;
  programId: string;
  name: string; // e.g. "A", "B"
  year: number;
  semester: number;
  termId?: string;
  capacity?: number;
}

export interface Subject {
  id: string;
  programId: string;
  name: string;
  code: string;
  credits: number;
  type: "theory" | "lab" | "project" | "elective";
  semester: number;
}

// ─── Term System ─────────────────────────────────────────────────────────────
export interface AcademicYear {
  id: string;
  label: string; // "2025-2026"
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export interface Term {
  id: string;
  academicYearId: string;
  label: string; // "Term 1" | "Term 2"
  termNumber: number;
  startDate: string;
  endDate: string;
  status: "upcoming" | "active" | "assessment" | "completed";
  currentWeek: number; // 1–10
}

export interface Week {
  id: string;
  termId: string;
  weekNumber: number; // 1–10
  label: string;
  startDate: string;
  endDate: string;
  isAssessmentWeek: boolean;
}

// ─── Timetable ────────────────────────────────────────────────────────────────
export type Weekday = "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday";

export interface TimeSlot {
  id: string;
  label: string; // "08:00 – 09:00"
  startTime: string;
  endTime: string;
}

export interface TimetableEntry {
  id: string;
  sectionId: string;
  subjectId: string;
  facultyId: string;
  roomId: string;
  day: Weekday;
  timeSlotId: string;
  termId: string;
}

// ─── Users ────────────────────────────────────────────────────────────────────
export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: Role;
  departmentId?: string;
  schoolId?: string;
  programId?: string;
  sectionId?: string;
  enrollmentNo?: string;
  employeeId?: string;
}

// ─── Assessment Engine ────────────────────────────────────────────────────────
export type AssessmentType = "quiz" | "assignment" | "lab" | "midterm" | "project" | "presentation";

export interface AssessmentTemplate {
  id: string;
  subjectId: string;
  termId: string;
  weekNumber: number;
  title: string;
  type: AssessmentType;
  maxMarks: number;
  weightage: number; // percentage
  instructions?: string;
  dueDate?: string;
  isPublished: boolean;
}

export interface Submission {
  id: string;
  assessmentId: string;
  studentId: string;
  submittedAt: string;
  fileUrl?: string;
  content?: string;
  status: "pending" | "submitted" | "late" | "evaluated";
  marksObtained?: number;
  feedback?: string;
  evaluatedBy?: string;
  evaluatedAt?: string;
}

// ─── Gradebook ────────────────────────────────────────────────────────────────
export interface GradeRecord {
  id: string;
  studentId: string;
  subjectId: string;
  termId: string;
  weeklyMarks: WeeklyMark[];
  totalInternal: number;
  totalExternal?: number;
  finalGrade?: string;
  gradePoint?: number;
  isPublished: boolean;
}

export interface WeeklyMark {
  weekNumber: number;
  assessmentId: string;
  marksObtained: number;
  maxMarks: number;
}

// ─── Navigation ───────────────────────────────────────────────────────────────
export interface NavItem {
  label: string;
  href: string;
  icon: string;
  badge?: string | number;
  children?: NavItem[];
  roles: Role[];
}

// ─── Stats / Dashboard ────────────────────────────────────────────────────────
export interface StatCard {
  label: string;
  value: string | number;
  change?: string;
  trend?: "up" | "down" | "neutral";
  icon: string;
}
