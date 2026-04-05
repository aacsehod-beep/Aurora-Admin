// ─── AssessmentFilters ────────────────────────────────────────────────────
// Controlled filter bar: week · type · subject · status.
// Any subset of filters can be shown via the `show` prop.

import { cn } from "@/lib/utils";
import type { AssessmentFilter, AssessmentType, AssessmentStatus, AssessmentItem } from "./types";

interface FilterOption<T extends string | number> {
  value: T | "all";
  label: string;
}

interface AssessmentFiltersProps {
  filter: AssessmentFilter;
  onChange: (next: AssessmentFilter) => void;
  /** Items used to populate subject options. */
  items: AssessmentItem[];
  /** Which filters to show. Default: all four. */
  show?: {
    week?: boolean;
    type?: boolean;
    subject?: boolean;
    status?: boolean;
  };
  /** Total teaching weeks. Default 10 (+ assessment week 11). */
  totalWeeks?: number;
  className?: string;
}

// ── Static option lists ────────────────────────────────────────────────────
const TYPE_OPTIONS: FilterOption<AssessmentType>[] = [
  { value: "all",          label: "All Types" },
  { value: "quiz",         label: "Quiz" },
  { value: "assignment",   label: "Assignment" },
  { value: "lab",          label: "Lab" },
  { value: "project",      label: "Project" },
  { value: "midterm",      label: "Midterm" },
  { value: "term-test",    label: "Term Test" },
  { value: "presentation", label: "Presentation" },
  { value: "final",        label: "Final" },
];

const STATUS_OPTIONS: FilterOption<AssessmentStatus>[] = [
  { value: "all",              label: "All Status" },
  { value: "upcoming",         label: "Upcoming" },
  { value: "open",             label: "Open" },
  { value: "submitted",        label: "Submitted" },
  { value: "late",             label: "Late" },
  { value: "evaluated",        label: "Evaluated" },
  { value: "published",        label: "Published" },
  { value: "missed",           label: "Missed" },
  { value: "draft",            label: "Draft" },
  { value: "pending_approval", label: "Pending Approval" },
  { value: "approved",         label: "Approved" },
];

function Select<T extends string | number>({
  value,
  options,
  onChange,
  className,
}: {
  value: T | "all";
  options: FilterOption<T>[];
  onChange: (v: T | "all") => void;
  className?: string;
}) {
  return (
    <select
      value={String(value)}
      onChange={(e) => {
        const raw = e.target.value as string;
        // Numeric weeks are stored as numbers
        const parsed = raw === "all" ? "all" : (isNaN(Number(raw)) ? raw : Number(raw));
        onChange(parsed as T | "all");
      }}
      className={cn(
        "text-xs rounded-lg border border-slate-200 bg-white px-2.5 py-1.5",
        "text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500",
        "cursor-pointer",
        className
      )}
    >
      {options.map((o) => (
        <option key={String(o.value)} value={String(o.value)}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

// ── Component ──────────────────────────────────────────────────────────────
export function AssessmentFilters({
  filter,
  onChange,
  items,
  show = { week: true, type: true, subject: true, status: true },
  totalWeeks = 10,
  className,
}: AssessmentFiltersProps) {
  function set<K extends keyof AssessmentFilter>(key: K, value: AssessmentFilter[K]) {
    onChange({ ...filter, [key]: value });
  }

  // Derive unique subjects from items
  const subjectOptions: FilterOption<string>[] = [
    { value: "all", label: "All Subjects" },
    ...Array.from(
      new Map(items.map((a) => [a.subjectId, { value: a.subjectId, label: `${a.subjectCode} – ${a.subjectName}` }])).values()
    ),
  ];

  // Build week options dynamically
  const weekOptions: FilterOption<number>[] = [
    { value: "all", label: "All Weeks" },
    ...Array.from({ length: totalWeeks }, (_, i) => ({
      value: i + 1 as number,
      label: `Week ${i + 1}`,
    })),
    { value: 11, label: "Assessment Wk" },
  ];

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {(show.week !== false) && (
        <Select
          value={filter.week}
          options={weekOptions}
          onChange={(v) => set("week", v as number | "all")}
        />
      )}
      {(show.type !== false) && (
        <Select
          value={filter.type}
          options={TYPE_OPTIONS}
          onChange={(v) => set("type", v as AssessmentType | "all")}
        />
      )}
      {(show.subject !== false) && subjectOptions.length > 2 && (
        <Select
          value={filter.subject}
          options={subjectOptions}
          onChange={(v) => set("subject", v as string | "all")}
        />
      )}
      {(show.status !== false) && (
        <Select
          value={filter.status}
          options={STATUS_OPTIONS}
          onChange={(v) => set("status", v as AssessmentStatus | "all")}
        />
      )}
    </div>
  );
}

// ── Utility: apply filter to an item list ──────────────────────────────────
export function applyFilter(items: AssessmentItem[], filter: AssessmentFilter): AssessmentItem[] {
  return items.filter((a) => {
    if (filter.week    !== "all" && a.weekNumber   !== filter.week)    return false;
    if (filter.type    !== "all" && a.type         !== filter.type)    return false;
    if (filter.subject !== "all" && a.subjectId    !== filter.subject) return false;
    if (filter.status  !== "all" && a.status       !== filter.status)  return false;
    return true;
  });
}
