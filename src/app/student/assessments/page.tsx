"use client";

import { useState, useMemo } from "react";
import {
  Upload, Clock, CheckCircle2, Eye, FileText, AlertTriangle,
  CalendarDays, X, Paperclip,
} from "lucide-react";
import { PageHeader, SectionCard } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Form";
import { STUDENT_ASSESSMENTS, CURRENT_STUDENT_WEEK } from "@/lib/mock-student";
import type { StudentAssessment, StudentAssessmentStatus } from "@/lib/mock-student";
import { cn } from "@/lib/utils";

// ─── Helpers ──────────────────────────────────────────────────────────────
function statusBadge(status: StudentAssessmentStatus) {
  if (status === "upcoming")  return <Badge variant="neutral" size="sm">Upcoming</Badge>;
  if (status === "open")      return <Badge variant="warning" size="sm" dot>Open</Badge>;
  if (status === "submitted") return <Badge variant="info"    size="sm" dot>Submitted</Badge>;
  if (status === "late")      return <Badge variant="danger"  size="sm" dot>Late</Badge>;
  if (status === "evaluated") return <Badge variant="purple"  size="sm" dot>Evaluated</Badge>;
  if (status === "published") return <Badge variant="success" size="sm" dot>Published</Badge>;
  if (status === "missed")    return <Badge variant="danger"  size="sm">Missed</Badge>;
  return null;
}

function typeBadge(type: StudentAssessment["type"]) {
  const map: Record<string, "default" | "info" | "purple" | "warning" | "danger"> = {
    quiz:        "default",
    assignment:  "info",
    lab:         "purple",
    project:     "warning",
    midterm:     "danger",
    "term-test": "danger",
  };
  return <Badge variant={map[type] ?? "neutral"} size="sm">{type}</Badge>;
}

const WEEKS = Array.from({ length: 10 }, (_, i) => i + 1);

// ─── Component ────────────────────────────────────────────────────────────
export default function StudentAssessmentsPage() {
  const [activeWeek, setActiveWeek] = useState(CURRENT_STUDENT_WEEK);
  const [uploadTarget, setUploadTarget] = useState<StudentAssessment | null>(null);
  const [viewTarget, setViewTarget] = useState<StudentAssessment | null>(null);
  const [fileName, setFileName] = useState("");
  const [localAssessments, setLocalAssessments] = useState(STUDENT_ASSESSMENTS);

  // Status summary strip
  const counts = useMemo(() => ({
    open:      localAssessments.filter((a) => a.status === "open").length,
    submitted: localAssessments.filter((a) => a.status === "submitted").length,
    evaluated: localAssessments.filter((a) => a.status === "evaluated").length,
    published: localAssessments.filter((a) => a.status === "published").length,
    missed:    localAssessments.filter((a) => a.status === "missed").length,
    late:      localAssessments.filter((a) => a.status === "late").length,
  }), [localAssessments]);

  const weekAssessments = localAssessments.filter(
    (a) => a.weekNumber === (activeWeek === 11 ? 11 : activeWeek)
  );

  function handleSubmit() {
    if (!uploadTarget || !fileName.trim()) return;
    const now = new Date().toISOString().slice(0, 16).replace("T", " ");
    setLocalAssessments((prev) =>
      prev.map((a) =>
        a.id === uploadTarget.id
          ? { ...a, status: "submitted" as StudentAssessmentStatus, submittedAt: now, fileName: fileName.trim() }
          : a
      )
    );
    setUploadTarget(null);
    setFileName("");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Assessments"
        subtitle="Weekly timeline • All scheduled assessments for this term"
      />

      {/* ── Status strip ── */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {[
          { label: "Open",      value: counts.open,      bg: "bg-amber-50  border-amber-200  text-amber-700" },
          { label: "Submitted", value: counts.submitted,  bg: "bg-blue-50   border-blue-200   text-blue-700" },
          { label: "Late",      value: counts.late,      bg: "bg-red-50    border-red-200    text-red-700" },
          { label: "Evaluated", value: counts.evaluated,  bg: "bg-purple-50 border-purple-200 text-purple-700" },
          { label: "Published", value: counts.published,  bg: "bg-green-50  border-green-200  text-green-700" },
          { label: "Missed",    value: counts.missed,     bg: "bg-red-50    border-red-300    text-red-800" },
        ].map((c) => (
          <div key={c.label} className={`border rounded-xl p-3 text-center ${c.bg}`}>
            <p className="text-xl font-bold">{c.value}</p>
            <p className="text-xs font-medium mt-0.5">{c.label}</p>
          </div>
        ))}
      </div>

      {/* ── Week tabs ── */}
      <div className="overflow-x-auto pb-1">
        <div className="flex gap-1.5 min-w-max">
          {WEEKS.map((w) => {
            const hasOpen = localAssessments.some(
              (a) => a.weekNumber === w && a.status === "open"
            );
            return (
              <button
                key={w}
                onClick={() => setActiveWeek(w)}
                className={cn(
                  "relative px-3 py-2 rounded-lg text-xs font-semibold transition-colors shrink-0 min-w-10",
                  activeWeek === w
                    ? "bg-indigo-600 text-white"
                    : w === CURRENT_STUDENT_WEEK
                    ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                    : "bg-white text-slate-600 border border-slate-200 hover:border-slate-300"
                )}
              >
                W{w}
                {hasOpen && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-amber-400 rounded-full" />
                )}
              </button>
            );
          })}
          {/* Assessment week */}
          <button
            onClick={() => setActiveWeek(11)}
            className={cn(
              "px-3 py-2 rounded-lg text-xs font-semibold transition-colors shrink-0",
              activeWeek === 11
                ? "bg-indigo-600 text-white"
                : "bg-white text-slate-600 border border-slate-200 hover:border-slate-300"
            )}
          >
            Assess. Wk
          </button>
        </div>
      </div>

      {/* ── Week content ── */}
      <SectionCard
        title={activeWeek === 11 ? "Assessment Week" : `Week ${activeWeek}`}
        subtitle={
          activeWeek === CURRENT_STUDENT_WEEK && activeWeek !== 11
            ? "Current week"
            : activeWeek < CURRENT_STUDENT_WEEK
            ? "Completed"
            : activeWeek === 11
            ? "Final assessments / examinations"
            : "Upcoming"
        }
      >
        {weekAssessments.length === 0 ? (
          <div className="text-center py-12">
            <CalendarDays size={36} className="mx-auto text-slate-200 mb-3" />
            <p className="text-sm text-slate-400">No assessments scheduled for this week.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {weekAssessments.map((a) => (
              <div
                key={a.id}
                className={cn(
                  "border rounded-xl p-4 transition-colors",
                  a.status === "missed"   ? "border-red-200 bg-red-50/30" :
                  a.status === "open"     ? "border-amber-200 bg-amber-50/20" :
                  a.status === "published"? "border-emerald-200 bg-green-50/10" :
                  a.status === "late"     ? "border-orange-200 bg-orange-50/20" :
                  "border-slate-200 bg-white"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  {/* Left */}
                  <div className="flex items-start gap-3 min-w-0">
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                      a.status === "open"      ? "bg-amber-100 text-amber-600" :
                      a.status === "published" ? "bg-emerald-100 text-emerald-600" :
                      a.status === "missed"    ? "bg-red-100 text-red-600" :
                      a.status === "submitted" || a.status === "late" ? "bg-blue-100 text-blue-600" :
                      a.status === "evaluated" ? "bg-purple-100 text-purple-600" :
                      "bg-slate-100 text-slate-500"
                    )}>
                      {a.status === "submitted" || a.status === "late" || a.status === "evaluated" || a.status === "published"
                        ? <CheckCircle2 size={18} />
                        : a.status === "missed"
                        ? <AlertTriangle size={18} />
                        : <FileText size={18} />
                      }
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-slate-800">{a.title}</span>
                        {typeBadge(a.type)}
                        {statusBadge(a.status)}
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-slate-500 flex-wrap">
                        <span className="font-mono text-indigo-600">{a.subjectCode}</span>
                        <span>{a.maxMarks} marks ({a.weightage}%)</span>
                        <span className={cn(
                          "font-medium",
                          a.status === "open" || a.status === "upcoming" ? "text-amber-600" : "text-slate-400"
                        )}>
                          Due: {a.dueDate}
                        </span>
                      </div>
                      {/* Submitted info */}
                      {a.submittedAt && (
                        <div className="flex items-center gap-1.5 mt-1 text-xs text-slate-500">
                          <Paperclip size={11} />
                          <span>{a.fileName}</span>
                          <span className="text-slate-400">· submitted {a.submittedAt}</span>
                        </div>
                      )}
                      {/* Published marks */}
                      {(a.status === "published" || a.status === "evaluated") && a.marksObtained !== undefined && (
                        <div className="mt-2 inline-flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-1.5">
                          <span className="text-xs text-slate-500">Marks:</span>
                          <span className={cn(
                            "text-sm font-bold",
                            (a.marksObtained / a.maxMarks) >= 0.75 ? "text-emerald-700" :
                            (a.marksObtained / a.maxMarks) >= 0.5 ? "text-indigo-700" : "text-amber-700"
                          )}>
                            {a.marksObtained}/{a.maxMarks}
                          </span>
                          {a.status === "evaluated" && (
                            <span className="text-xs text-purple-600 font-medium">(Not yet published)</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    {a.status === "open" && (
                      <Button
                        size="sm"
                        icon={<Upload size={13} />}
                        onClick={() => { setUploadTarget(a); setFileName(""); }}
                      >
                        Submit
                      </Button>
                    )}
                    {(a.status === "submitted" || a.status === "late" || a.status === "evaluated" || a.status === "published") && (
                      <button
                        onClick={() => setViewTarget(a)}
                        className="flex items-center gap-1.5 text-xs text-slate-600 hover:text-indigo-600 border border-slate-200 hover:border-indigo-200 rounded-lg px-2.5 py-1.5 transition-colors"
                      >
                        <Eye size={12} /> View
                      </button>
                    )}
                    {a.status === "missed" && (
                      <span className="text-xs text-red-500 font-medium">Window closed</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {/* ── Upload Dialog ── */}
      <Dialog
        open={!!uploadTarget}
        onClose={() => setUploadTarget(null)}
        title="Submit Assignment"
        subtitle={uploadTarget?.title}
        size="md"
        footer={
          <div className="flex justify-end gap-2">
            <button
              className="text-sm px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              onClick={() => setUploadTarget(null)}
            >
              Cancel
            </button>
            <button
              className="text-sm px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-40"
              disabled={!fileName.trim()}
              onClick={handleSubmit}
            >
              Submit
            </button>
          </div>
        }
      >
        {uploadTarget && (
          <div className="space-y-4">
            <div className="bg-slate-50 rounded-lg p-3 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Subject:</span>
                <span className="font-medium">{uploadTarget.subjectCode} – {uploadTarget.subjectName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Max marks:</span>
                <span className="font-medium">{uploadTarget.maxMarks}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Due date:</span>
                <span className="font-medium text-amber-600">{uploadTarget.dueDate}</span>
              </div>
            </div>

            <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center hover:border-indigo-300 transition-colors">
              <Upload size={24} className="mx-auto text-slate-300 mb-2" />
              <p className="text-sm text-slate-500 mb-3">Drag & drop your file here, or enter a name below</p>
              <Input
                placeholder="e.g. sorting_implementation.zip"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                prefix={<Paperclip size={14} />}
              />
            </div>

            <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-3">
              <p className="text-xs font-semibold text-indigo-800 mb-1">Instructions</p>
              <p className="text-xs text-indigo-700">{uploadTarget.instructions}</p>
            </div>
          </div>
        )}
      </Dialog>

      {/* ── View Submission Dialog ── */}
      <Dialog
        open={!!viewTarget}
        onClose={() => setViewTarget(null)}
        title="Submission Details"
        subtitle={viewTarget?.title}
        size="md"
      >
        {viewTarget && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-slate-50 rounded-lg p-3">
                <p className="text-xs text-slate-500 mb-0.5">Subject</p>
                <p className="font-medium text-slate-800">{viewTarget.subjectCode}</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <p className="text-xs text-slate-500 mb-0.5">Status</p>
                {statusBadge(viewTarget.status)}
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <p className="text-xs text-slate-500 mb-0.5">Submitted</p>
                <p className="font-medium text-slate-800">{viewTarget.submittedAt ?? "—"}</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <p className="text-xs text-slate-500 mb-0.5">File</p>
                <p className="font-medium text-slate-800 truncate">{viewTarget.fileName ?? "—"}</p>
              </div>
            </div>
            {viewTarget.marksObtained !== undefined && (
              <div className={cn(
                "rounded-xl p-4 border",
                viewTarget.status === "published" ? "bg-emerald-50 border-emerald-200" : "bg-purple-50 border-purple-200"
              )}>
                <p className="text-xs font-semibold text-slate-600 mb-2">
                  {viewTarget.status === "published" ? "Result" : "Evaluation (not yet published)"}
                </p>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-slate-800">{viewTarget.marksObtained}</span>
                  <span className="text-slate-400">/ {viewTarget.maxMarks}</span>
                </div>
                {viewTarget.remarks && (
                  <p className="text-xs text-slate-600 mt-2 bg-white rounded-lg p-2 border">{viewTarget.remarks}</p>
                )}
              </div>
            )}
          </div>
        )}
      </Dialog>
    </div>
  );
}
