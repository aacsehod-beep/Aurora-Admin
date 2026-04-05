import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { Role, GradeRecord } from "./types";
import { GRADE_SCALE } from "./constants";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getRoleLabel(role: Role): string {
  const labels: Record<Role, string> = {
    admin: "Administrator",
    dean: "Dean",
    hod: "Head of Department",
    faculty: "Faculty",
    student: "Student",
  };
  return labels[role];
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function getPercentage(obtained: number, max: number): number {
  if (max === 0) return 0;
  return Math.round((obtained / max) * 100);
}

export function getLetterGrade(percent: number): { grade: string; gp: number; label: string } {
  for (const scale of GRADE_SCALE) {
    if (percent >= scale.minPercent) return scale;
  }
  return GRADE_SCALE[GRADE_SCALE.length - 1];
}

export function calculateCGPA(records: GradeRecord[]): number {
  const published = records.filter((r) => r.isPublished && r.gradePoint !== undefined);
  if (published.length === 0) return 0;
  const sum = published.reduce((acc, r) => acc + (r.gradePoint ?? 0), 0);
  return Math.round((sum / published.length) * 100) / 100;
}

export function getTermWeekStatus(currentWeek: number, weekNumber: number): "past" | "current" | "upcoming" {
  if (weekNumber < currentWeek) return "past";
  if (weekNumber === currentWeek) return "current";
  return "upcoming";
}
