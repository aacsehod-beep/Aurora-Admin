import { cn } from "@/lib/utils";
import { getLetterGrade, getPercentage } from "@/lib/utils";

interface GradeBadgeProps {
  grade: string;
  className?: string;
}

const GRADE_COLORS: Record<string, string> = {
  O: "bg-emerald-100 text-emerald-800 border-emerald-200",
  "A+": "bg-green-100 text-green-800 border-green-200",
  A: "bg-teal-100 text-teal-800 border-teal-200",
  "B+": "bg-blue-100 text-blue-800 border-blue-200",
  B: "bg-indigo-100 text-indigo-800 border-indigo-200",
  C: "bg-amber-100 text-amber-800 border-amber-200",
  P: "bg-orange-100 text-orange-800 border-orange-200",
  F: "bg-red-100 text-red-800 border-red-200",
};

export function GradeBadge({ grade, className }: GradeBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center w-8 h-8 rounded-full border text-xs font-bold",
        GRADE_COLORS[grade] ?? "bg-slate-100 text-slate-600 border-slate-200",
        className
      )}
    >
      {grade}
    </span>
  );
}

interface MarksDisplayProps {
  obtained: number;
  max: number;
  showGrade?: boolean;
}

export function MarksDisplay({ obtained, max, showGrade = true }: MarksDisplayProps) {
  const pct = getPercentage(obtained, max);
  const { grade } = getLetterGrade(pct);

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-semibold text-slate-800">
        {obtained}/{max}
      </span>
      {showGrade && <GradeBadge grade={grade} />}
    </div>
  );
}
