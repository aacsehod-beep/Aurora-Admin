// ─── AssessmentList ────────────────────────────────────────────────────────
// Opinionated composition of WeekTabs + AssessmentFilters + AssessmentCard.
//
// Can be used in two modes:
//   1. Controlled  — caller owns filter/week state and passes handlers.
//   2. Uncontrolled — component manages filter/week state internally.
//
// Supports two layouts:
//   • "tabs"  — week tabs on top, filtered list below (default)
//   • "group" — cards are sorted and visually grouped by week

"use client";

import { useState, useMemo } from "react";
import { ClipboardList, ChevronDown, ChevronUp } from "lucide-react";
import { SectionCard } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { WeekTabs } from "./WeekTabs";
import { AssessmentFilters, applyFilter } from "./AssessmentFilters";
import { AssessmentCard } from "./AssessmentCard";
import type {
  AssessmentItem,
  AssessmentActions,
  AssessmentFilter,
  ViewerRole,
} from "./types";
import { DEFAULT_FILTER } from "./types";
import { cn } from "@/lib/utils";

// ── Status strip ───────────────────────────────────────────────────────────
function StatusStrip({ items }: { items: AssessmentItem[] }) {
  const counts = {
    open:      items.filter((a) => a.status === "open").length,
    submitted: items.filter((a) => a.status === "submitted").length,
    evaluated: items.filter((a) => a.status === "evaluated").length,
    published: items.filter((a) => a.status === "published").length,
    missed:    items.filter((a) => a.status === "missed").length,
    late:      items.filter((a) => a.status === "late").length,
  };

  const cells = [
    { label: "Open",      value: counts.open,      bg: "bg-amber-50  border-amber-200  text-amber-700" },
    { label: "Submitted", value: counts.submitted,  bg: "bg-blue-50   border-blue-200   text-blue-700" },
    { label: "Late",      value: counts.late,       bg: "bg-red-50    border-red-200    text-red-700" },
    { label: "Evaluated", value: counts.evaluated,  bg: "bg-purple-50 border-purple-200 text-purple-700" },
    { label: "Published", value: counts.published,  bg: "bg-green-50  border-green-200  text-green-700" },
    { label: "Missed",    value: counts.missed,     bg: "bg-red-50    border-red-300    text-red-800" },
  ].filter((c) => c.value > 0);

  if (cells.length === 0) return null;

  return (
    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
      {cells.map((c) => (
        <div key={c.label} className={`border rounded-xl p-3 text-center ${c.bg}`}>
          <p className="text-xl font-bold leading-none">{c.value}</p>
          <p className="text-xs font-medium mt-1">{c.label}</p>
        </div>
      ))}
    </div>
  );
}

// ── Week group header (used in "group" layout) ─────────────────────────────
function WeekGroupHeader({
  weekNumber,
  count,
  expanded,
  onToggle,
}: {
  weekNumber: number;
  count: number;
  expanded: boolean;
  onToggle: () => void;
}) {
  const isAssessment = weekNumber === 11;
  return (
    <button
      onClick={onToggle}
      className="w-full flex items-center gap-3 px-1 py-2 text-left group"
      aria-expanded={expanded}
    >
      <span
        className={cn(
          "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0",
          isAssessment
            ? "bg-orange-100 text-orange-700"
            : "bg-indigo-100 text-indigo-700"
        )}
      >
        {isAssessment ? "E" : `W${weekNumber}`}
      </span>
      <span className="text-sm font-semibold text-slate-700 group-hover:text-slate-900">
        {isAssessment ? "Assessment Week" : `Week ${weekNumber}`}
      </span>
      <Badge variant="neutral" size="sm" className="ml-1">
        {count}
      </Badge>
      <span className="ml-auto text-slate-400">
        {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </span>
    </button>
  );
}

// ── Props ──────────────────────────────────────────────────────────────────
interface AssessmentListProps {
  items: AssessmentItem[];
  role?: ViewerRole;
  actions?: AssessmentActions;

  /** "tabs" (default): week tab bar on top, list below.
   *  "group": all items sorted into collapsible week groups. */
  layout?: "tabs" | "group";

  /** Current academic week — passed to WeekTabs for highlight. */
  currentWeek?: number;

  /** Controlled filter. If omitted, component manages state internally. */
  filter?: AssessmentFilter;
  onFilterChange?: (f: AssessmentFilter) => void;

  /** Which filter controls to show. */
  showFilters?: {
    week?: boolean;
    type?: boolean;
    subject?: boolean;
    status?: boolean;
  };

  /** Show the status summary strip above the list. Default true. */
  showStatusStrip?: boolean;

  /** Show subject label on each card. Default true when multiple subjects. */
  showSubjectOnCard?: boolean;

  /** Custom empty-state message. */
  emptyMessage?: string;

  /** Optional create button rendered in the section card header. */
  headerAction?: React.ReactNode;

  title?: string;
  subtitle?: string;
  className?: string;
}

// ── Component ──────────────────────────────────────────────────────────────
export function AssessmentList({
  items,
  role = "student",
  actions = {},
  layout = "tabs",
  currentWeek,
  filter: controlledFilter,
  onFilterChange,
  showFilters = { week: false, type: true, subject: true, status: true },
  showStatusStrip = true,
  showSubjectOnCard,
  emptyMessage = "No assessments found.",
  headerAction,
  title = "Assessments",
  subtitle,
  className,
}: AssessmentListProps) {
  // Internal state for uncontrolled mode
  const [internalFilter, setInternalFilter] = useState<AssessmentFilter>(DEFAULT_FILTER);
  const [activeWeek, setActiveWeek] = useState<number>(currentWeek ?? 1);

  // Use controlled or internal filter
  const filter = controlledFilter ?? internalFilter;
  function handleFilterChange(f: AssessmentFilter) {
    if (onFilterChange) onFilterChange(f);
    else setInternalFilter(f);
  }

  // For "tabs" layout, week is driven by WeekTabs (not filter.week)
  const effectiveItems = useMemo(() => {
    const base = layout === "tabs"
      ? items.filter((a) => a.weekNumber === activeWeek)
      : items;
    return applyFilter(base, { ...filter, week: layout === "tabs" ? "all" : filter.week });
  }, [items, filter, activeWeek, layout]);

  // For "group" layout — group and sort by week
  const weekGroups: number[] = useMemo(() => {
    if (layout !== "group") return [];
    const weeks = [...new Set(effectiveItems.map((a) => a.weekNumber))].sort((a, b) => a - b);
    return weeks;
  }, [effectiveItems, layout]);

  const [collapsedWeeks, setCollapsedWeeks] = useState<Set<number>>(new Set());
  function toggleWeek(w: number) {
    setCollapsedWeeks((prev) => {
      const next = new Set(prev);
      next.has(w) ? next.delete(w) : next.add(w);
      return next;
    });
  }

  // Whether to show subject label on cards
  const uniqueSubjects = new Set(items.map((a) => a.subjectId)).size;
  const shouldShowSubject = showSubjectOnCard ?? uniqueSubjects > 1;

  return (
    <div className={cn("space-y-4", className)}>
      {/* ── Status strip ── */}
      {showStatusStrip && <StatusStrip items={items} />}

      {/* ── Filters (type/subject/status) ── */}
      {(showFilters.type || showFilters.subject || showFilters.status) && (
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <AssessmentFilters
            filter={filter}
            onChange={handleFilterChange}
            items={items}
            show={{
              week: showFilters.week && layout === "group",
              type: showFilters.type,
              subject: showFilters.subject,
              status: showFilters.status,
            }}
          />
          {headerAction && <div className="ml-auto">{headerAction}</div>}
        </div>
      )}

      {/* ── Week Tabs (tabs layout only) ── */}
      {layout === "tabs" && (
        <WeekTabs
          activeWeek={activeWeek}
          onChange={setActiveWeek}
          items={items}
          currentWeek={currentWeek}
        />
      )}

      {/* ── Card list / groups ── */}
      <SectionCard
        title={title}
        subtitle={subtitle}
        action={layout === "tabs" ? (
          <span className="text-xs text-slate-400">
            {effectiveItems.length} assessment{effectiveItems.length !== 1 ? "s" : ""}
          </span>
        ) : undefined}
      >
        {effectiveItems.length === 0 ? (
          <div className="text-center py-12">
            <ClipboardList size={32} className="mx-auto text-slate-200 mb-2" />
            <p className="text-sm text-slate-400">{emptyMessage}</p>
          </div>
        ) : layout === "tabs" ? (
          <div className="space-y-3">
            {effectiveItems.map((item) => (
              <AssessmentCard
                key={item.id}
                item={item}
                role={role}
                actions={actions}
                showSubject={shouldShowSubject}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {weekGroups.map((week) => {
              const group = effectiveItems.filter((a) => a.weekNumber === week);
              const isCollapsed = collapsedWeeks.has(week);
              return (
                <div key={week}>
                  <WeekGroupHeader
                    weekNumber={week}
                    count={group.length}
                    expanded={!isCollapsed}
                    onToggle={() => toggleWeek(week)}
                  />
                  {!isCollapsed && (
                    <div className="space-y-3 mt-2 ml-2">
                      {group.map((item) => (
                        <AssessmentCard
                          key={item.id}
                          item={item}
                          role={role}
                          actions={actions}
                          showSubject={shouldShowSubject}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
