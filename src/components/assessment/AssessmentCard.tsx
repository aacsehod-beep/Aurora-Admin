// ─── AssessmentCard ────────────────────────────────────────────────────────
// Role-aware card for a single assessment.
//
// • student  → shows submission state and upload / view-marks actions
// • faculty  → shows class submission progress and edit / publish actions
// • admin    → read-only overview with approval indicator
//
// All action callbacks are optional — omitting them hides the button.

import { cn } from "@/lib/utils";
import { getPercentage } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import {
  Clock, Upload, Eye, Edit2, Trash2, Send,
  CheckCircle2, AlertTriangle, Users, CalendarDays, BookOpen,
} from "lucide-react";
import type { AssessmentItem, AssessmentActions, ViewerRole } from "./types";

// ── Status presentation ────────────────────────────────────────────────────
function StatusBadge({ status }: { status: AssessmentItem["status"] }) {
  const map: Record<
    AssessmentItem["status"],
    { variant: "default" | "success" | "warning" | "danger" | "info" | "purple" | "neutral"; label: string }
  > = {
    upcoming:         { variant: "neutral",  label: "Upcoming" },
    open:             { variant: "warning",  label: "Open" },
    submitted:        { variant: "info",     label: "Submitted" },
    late:             { variant: "danger",   label: "Late" },
    evaluated:        { variant: "purple",   label: "Evaluated" },
    published:        { variant: "success",  label: "Published" },
    missed:           { variant: "danger",   label: "Missed" },
    draft:            { variant: "neutral",  label: "Draft" },
    pending_approval: { variant: "warning",  label: "Pending Approval" },
    approved:         { variant: "info",     label: "Approved" },
  };
  const { variant, label } = map[status] ?? { variant: "neutral", label: status };
  return (
    <Badge
      variant={variant}
      size="sm"
      dot={["open", "submitted", "late", "evaluated", "published", "pending_approval"].includes(status)}
    >
      {label}
    </Badge>
  );
}

function TypeBadge({ type }: { type: AssessmentItem["type"] }) {
  const map: Record<AssessmentItem["type"], "default" | "info" | "purple" | "warning" | "danger" | "neutral"> = {
    quiz:         "default",
    assignment:   "info",
    lab:          "purple",
    project:      "warning",
    midterm:      "danger",
    "term-test":  "danger",
    presentation: "info",
    final:        "danger",
  };
  return (
    <Badge variant={map[type] ?? "neutral"} size="sm" className="capitalize">
      {type}
    </Badge>
  );
}

function WeekLabel({ weekNumber }: { weekNumber: number }) {
  const isAssessment = weekNumber === 11;
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold shrink-0",
        isAssessment
          ? "bg-orange-100 text-orange-700"
          : "bg-indigo-100 text-indigo-700"
      )}
      title={isAssessment ? "Assessment Week" : `Week ${weekNumber}`}
    >
      {isAssessment ? "E" : `W${weekNumber}`}
    </span>
  );
}

// ── Left-border colour keyed to status ────────────────────────────────────
const BORDER_COLOR: Partial<Record<AssessmentItem["status"], string>> = {
  open:             "border-l-amber-400",
  submitted:        "border-l-blue-400",
  late:             "border-l-red-400",
  evaluated:        "border-l-purple-400",
  published:        "border-l-green-400",
  missed:           "border-l-red-600",
  draft:            "border-l-slate-300",
  pending_approval: "border-l-amber-400",
  approved:         "border-l-indigo-400",
  upcoming:         "border-l-slate-200",
};

// ── Deadline rendering helper ──────────────────────────────────────────────
function DeadlineRow({ dueDate }: { dueDate: string }) {
  const due = new Date(dueDate);
  const now = new Date();
  const diffMs = due.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  const isOverdue = diffMs < 0;
  const isUrgent  = !isOverdue && diffDays <= 2;

  return (
    <div className="flex items-center gap-1.5 text-xs">
      <Clock
        size={11}
        className={cn(
          isOverdue ? "text-red-500" : isUrgent ? "text-amber-500" : "text-slate-400"
        )}
      />
      <span
        className={cn(
          isOverdue ? "text-red-600 font-medium" : isUrgent ? "text-amber-700" : "text-slate-500"
        )}
      >
        {isOverdue
          ? `Overdue (${dueDate})`
          : isUrgent
          ? `Due in ${diffDays}d — ${dueDate}`
          : `Due ${dueDate}`}
      </span>
    </div>
  );
}

// ── Student-specific footer ────────────────────────────────────────────────
function StudentFooter({
  item,
  actions,
}: {
  item: AssessmentItem;
  actions: AssessmentActions;
}) {
  const canUpload  = item.status === "open" || item.status === "late";
  const hasMarks   = item.marksObtained !== undefined;
  const pct        = hasMarks ? getPercentage(item.marksObtained!, item.maxMarks) : null;

  return (
    <div className="mt-3 space-y-2">
      {/* Marks bar for evaluated / published */}
      {hasMarks && pct !== null && (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Marks</span>
            <span className="font-semibold text-slate-800">
              {item.marksObtained} / {item.maxMarks}
            </span>
          </div>
          <ProgressBar
            value={item.marksObtained!}
            max={item.maxMarks}
            color={pct >= 80 ? "green" : pct >= 60 ? "indigo" : "red"}
            size="sm"
          />
        </div>
      )}

      {/* Remarks */}
      {item.remarks && (
        <p className="text-xs text-slate-500 italic bg-slate-50 rounded-md px-2.5 py-1.5 border border-slate-100">
          "{item.remarks}"
        </p>
      )}

      {/* File submitted */}
      {item.fileName && (
        <p className="text-xs text-slate-500 flex items-center gap-1">
          <CheckCircle2 size={11} className="text-green-500" />
          {item.fileName}
          {item.submittedAt && <span className="text-slate-400 ml-1">· {item.submittedAt}</span>}
        </p>
      )}

      {/* Action buttons */}
      <div className="flex items-center gap-2 pt-1">
        {canUpload && actions.onUpload && (
          <Button
            size="sm"
            variant="primary"
            icon={<Upload size={12} />}
            onClick={() => actions.onUpload!(item)}
          >
            Submit
          </Button>
        )}
        {(item.status === "evaluated" || item.status === "published" || item.status === "submitted") &&
          actions.onView && (
            <Button
              size="sm"
              variant="outline"
              icon={<Eye size={12} />}
              onClick={() => actions.onView!(item)}
            >
              View Details
            </Button>
          )}
      </div>
    </div>
  );
}

// ── Faculty-specific footer ────────────────────────────────────────────────
function FacultyFooter({
  item,
  actions,
}: {
  item: AssessmentItem;
  actions: AssessmentActions;
}) {
  const total  = item.totalStudents ?? 0;
  const recvd  = item.submissionsReceived ?? 0;
  const evaled = item.evaluatedCount ?? 0;
  const pct    = total > 0 ? getPercentage(recvd, total) : 0;

  const canPublish =
    item.status === "evaluated" || item.status === "approved";

  return (
    <div className="mt-3 space-y-2">
      {total > 0 && (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <Users size={11} /> Submissions
            </span>
            <span className="font-medium text-slate-700">
              {recvd}/{total}
              {item.lateSubmissions ? (
                <span className="text-red-500 ml-1.5">+{item.lateSubmissions} late</span>
              ) : null}
            </span>
          </div>
          <ProgressBar
            value={recvd}
            max={total}
            color={pct >= 80 ? "green" : pct >= 50 ? "indigo" : "amber"}
            size="sm"
          />
          {evaled > 0 && (
            <p className="text-xs text-slate-400">{evaled}/{recvd} evaluated</p>
          )}
        </div>
      )}

      <div className="flex items-center gap-2 pt-1 flex-wrap">
        {actions.onEdit && (
          <Button
            size="sm"
            variant="outline"
            icon={<Edit2 size={12} />}
            onClick={() => actions.onEdit!(item)}
          >
            Edit
          </Button>
        )}
        {canPublish && actions.onPublish && (
          <Button
            size="sm"
            variant="primary"
            icon={<Send size={12} />}
            onClick={() => actions.onPublish!(item)}
          >
            Publish
          </Button>
        )}
        {actions.onDelete && (
          <Button
            size="sm"
            variant="ghost"
            icon={<Trash2 size={12} />}
            className="text-red-500 hover:text-red-600 hover:bg-red-50 ml-auto"
            onClick={() => actions.onDelete!(item)}
          >
            Delete
          </Button>
        )}
      </div>
    </div>
  );
}

// ── Admin-specific footer ─────────────────────────────────────────────────
function AdminFooter({ item, actions }: { item: AssessmentItem; actions: AssessmentActions }) {
  return (
    <div className="mt-3 flex items-center gap-2">
      {actions.onView && (
        <Button
          size="sm"
          variant="outline"
          icon={<Eye size={12} />}
          onClick={() => actions.onView!(item)}
        >
          Review
        </Button>
      )}
      {item.status === "pending_approval" && actions.onPublish && (
        <Button
          size="sm"
          variant="primary"
          icon={<CheckCircle2 size={12} />}
          onClick={() => actions.onPublish!(item)}
        >
          Approve
        </Button>
      )}
    </div>
  );
}

// ── Main card ──────────────────────────────────────────────────────────────
export interface AssessmentCardProps {
  item: AssessmentItem;
  role?: ViewerRole;
  actions?: AssessmentActions;
  /** Show the subject code/name label. Default true. */
  showSubject?: boolean;
  /** Show week circle. Default true. */
  showWeek?: boolean;
  className?: string;
}

export function AssessmentCard({
  item,
  role = "student",
  actions = {},
  showSubject = true,
  showWeek = true,
  className,
}: AssessmentCardProps) {
  const borderColor = BORDER_COLOR[item.status] ?? "border-l-slate-200";

  return (
    <div
      className={cn(
        "bg-white rounded-xl border border-slate-200 border-l-4 p-4 transition-shadow hover:shadow-sm",
        borderColor,
        className
      )}
    >
      {/* ── Header row ── */}
      <div className="flex items-start gap-3">
        {showWeek && <WeekLabel weekNumber={item.weekNumber} />}

        <div className="flex-1 min-w-0">
          {/* Title + status */}
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <p className="text-sm font-semibold text-slate-900 leading-tight">
              {item.title}
            </p>
            <StatusBadge status={item.status} />
          </div>

          {/* Meta row */}
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <TypeBadge type={item.type} />
            {showSubject && (
              <Badge variant="neutral" size="sm">
                {item.subjectCode}
              </Badge>
            )}
            <span className="text-xs text-slate-400">
              {item.maxMarks} marks · {item.weightage}%
            </span>
          </div>

          {/* Deadline */}
          <div className="mt-1.5">
            <DeadlineRow dueDate={item.dueDate} />
          </div>
        </div>
      </div>

      {/* ── Instructions preview ── */}
      {item.instructions && (
        <p className="mt-2.5 text-xs text-slate-500 line-clamp-2 pl-10">
          {item.instructions}
        </p>
      )}

      {/* ── Role-specific footer ── */}
      <div className="pl-10">
        {role === "student" && (
          <StudentFooter item={item} actions={actions} />
        )}
        {role === "faculty" && (
          <FacultyFooter item={item} actions={actions} />
        )}
        {role === "admin" && (
          <AdminFooter item={item} actions={actions} />
        )}
      </div>
    </div>
  );
}
