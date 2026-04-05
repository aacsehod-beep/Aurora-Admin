"use client";

import { useState, useMemo } from "react";
import {
  Upload, Search, Paperclip, CheckCircle2, Clock, AlertTriangle,
  X, Star, FileText,
} from "lucide-react";
import { PageHeader, SectionCard } from "@/components/ui/PageHeader";
import { Tabs } from "@/components/ui/Tabs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Input, Select } from "@/components/ui/Form";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { STUDENT_ASSESSMENTS, STUDENT_SUBJECTS, CURRENT_STUDENT_WEEK } from "@/lib/mock-student";
import type { StudentAssessment, StudentAssessmentStatus } from "@/lib/mock-student";
import { cn } from "@/lib/utils";

// ─── Helpers ──────────────────────────────────────────────────────────────
function statusBadge(status: StudentAssessmentStatus) {
  if (status === "upcoming")  return <Badge variant="neutral" size="sm">Upcoming</Badge>;
  if (status === "open")      return <Badge variant="warning" size="sm" dot>Open – Submit</Badge>;
  if (status === "submitted") return <Badge variant="info"    size="sm" dot>Submitted</Badge>;
  if (status === "late")      return <Badge variant="danger"  size="sm" dot>Late</Badge>;
  if (status === "evaluated") return <Badge variant="purple"  size="sm" dot>Evaluated</Badge>;
  if (status === "published") return <Badge variant="success" size="sm" dot>Published</Badge>;
  if (status === "missed")    return <Badge variant="danger"  size="sm">Missed</Badge>;
  return null;
}

const TAB_KEYS = ["all", "open", "submitted", "evaluated", "published", "missed"] as const;

// ─── Component ────────────────────────────────────────────────────────────
export default function StudentSubmissionsPage() {
  const [activeTab, setActiveTab] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("");
  const [uploadTarget, setUploadTarget] = useState<StudentAssessment | null>(null);
  const [viewTarget, setViewTarget] = useState<StudentAssessment | null>(null);
  const [fileName, setFileName] = useState("");
  const [localAssessments, setLocalAssessments] = useState(STUDENT_ASSESSMENTS);

  // Tab counts
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: 0, open: 0, submitted: 0, evaluated: 0, published: 0, missed: 0 };
    localAssessments.forEach((a) => {
      c.all++;
      if (TAB_KEYS.includes(a.status as typeof TAB_KEYS[number])) c[a.status] = (c[a.status] ?? 0) + 1;
    });
    return c;
  }, [localAssessments]);

  const tabs = TAB_KEYS.map((k) => ({
    key: k,
    label: k.charAt(0).toUpperCase() + k.slice(1),
    badge: counts[k],
  }));

  const subjectOptions = [
    { value: "", label: "All Subjects" },
    ...STUDENT_SUBJECTS.map((s) => ({ value: s.id, label: `${s.subjectCode} – ${s.subjectName}` })),
  ];

  // Filtered assessments
  const displayed = useMemo(() => {
    return localAssessments.filter((a) => {
      if (activeTab !== "all" && a.status !== activeTab) return false;
      if (subjectFilter && a.subjectId !== subjectFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        if (!a.title.toLowerCase().includes(q) && !a.subjectCode.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [localAssessments, activeTab, subjectFilter, search]);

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
        title="My Submissions"
        subtitle="Track all your assignments — submit, view results, and read feedback"
      />

      {/* ── Stat strip ── */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {[
          { label: "Open",      value: counts.open,      bg: "bg-amber-50  border-amber-200  text-amber-700" },
          { label: "Submitted", value: counts.submitted,  bg: "bg-blue-50   border-blue-200   text-blue-700" },
          { label: "Late",      value: localAssessments.filter((a) => a.status === "late").length, bg: "bg-orange-50 border-orange-200 text-orange-700" },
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

      {/* ── Tabs ── */}
      <Tabs tabs={tabs} active={activeTab} onChange={setActiveTab} />

      {/* ── Filters ── */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by title or subject code…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-200"
          />
        </div>
        <Select
          options={subjectOptions}
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="w-48"
        />
      </div>

      {/* ── List ── */}
      <SectionCard>
        {displayed.length === 0 ? (
          <div className="text-center py-12">
            <FileText size={36} className="mx-auto text-slate-200 mb-3" />
            <p className="text-sm text-slate-400">No submissions match your filters.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayed.map((a) => (
              <div
                key={a.id}
                className={cn(
                  "border rounded-xl p-4 transition-colors",
                  a.status === "open"      ? "border-amber-200 bg-amber-50/20" :
                  a.status === "published" ? "border-emerald-100 bg-green-50/10" :
                  a.status === "missed"    ? "border-red-200 bg-red-50/20" :
                  a.status === "late"      ? "border-orange-200 bg-orange-50/20" :
                  "border-slate-200 hover:bg-slate-50"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  {/* Icon */}
                  <div className={cn(
                    "w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5",
                    a.status === "open"      ? "bg-amber-100 text-amber-600" :
                    a.status === "published" ? "bg-emerald-100 text-emerald-600" :
                    a.status === "missed"    ? "bg-red-100 text-red-600" :
                    a.status === "submitted" || a.status === "late" ? "bg-blue-100 text-blue-600" :
                    a.status === "evaluated" ? "bg-purple-100 text-purple-600" :
                    "bg-slate-100 text-slate-400"
                  )}>
                    {a.status === "submitted" || a.status === "late" || a.status === "evaluated" || a.status === "published"
                      ? <CheckCircle2 size={16} />
                      : a.status === "missed" ? <AlertTriangle size={16} />
                      : a.status === "open"   ? <Upload size={16} />
                      : <Clock size={16} />
                    }
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-slate-800">{a.title}</span>
                      {statusBadge(a.status)}
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-500 flex-wrap">
                      <span className="font-mono text-indigo-600 font-medium">{a.subjectCode}</span>
                      <span>Wk {a.weekNumber === 11 ? "Assess." : a.weekNumber}</span>
                      <span>{a.maxMarks} marks</span>
                      <span>Due {a.dueDate}</span>
                    </div>

                    {/* Submitted file */}
                    {a.submittedAt && (
                      <div className="flex items-center gap-1.5 mt-1.5 text-xs text-slate-500">
                        <Paperclip size={11} className="text-slate-400" />
                        <span className="text-slate-600">{a.fileName}</span>
                        <span className="text-slate-400">· {a.submittedAt}</span>
                        {a.status === "late" && <Badge variant="warning" size="sm">Late</Badge>}
                      </div>
                    )}

                    {/* Published / Evaluated marks */}
                    {a.marksObtained !== undefined && (
                      <div className="mt-2 flex items-center gap-3">
                        <div className={cn(
                          "inline-flex items-center gap-1.5 rounded-lg px-3 py-1 border text-xs font-medium",
                          a.status === "published" ? "bg-emerald-50 border-emerald-200 text-emerald-700" :
                          "bg-purple-50 border-purple-200 text-purple-700"
                        )}>
                          <Star size={11} />
                          {a.marksObtained}/{a.maxMarks}
                          {" "}({Math.round((a.marksObtained / a.maxMarks) * 100)}%)
                        </div>
                        <div className="w-24">
                          <ProgressBar
                            value={a.marksObtained}
                            max={a.maxMarks}
                            color={
                              a.marksObtained / a.maxMarks >= 0.75 ? "green" :
                              a.marksObtained / a.maxMarks >= 0.5  ? "indigo" : "amber"
                            }
                            size="sm"
                          />
                        </div>
                        {a.status === "evaluated" && (
                          <span className="text-xs text-purple-600">(Awaiting publish)</span>
                        )}
                      </div>
                    )}

                    {/* Feedback */}
                    {a.remarks && (
                      <div className="mt-2 bg-white border border-slate-100 rounded-lg px-3 py-2 text-xs text-slate-600 italic">
                        "{a.remarks}"
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="shrink-0 flex items-center gap-1.5">
                    {a.status === "open" && (
                      <Button
                        size="sm"
                        icon={<Upload size={13} />}
                        onClick={() => { setUploadTarget(a); setFileName(""); }}
                      >
                        Submit
                      </Button>
                    )}
                    {["submitted", "late", "evaluated", "published"].includes(a.status) && (
                      <button
                        onClick={() => setViewTarget(a)}
                        className="text-xs text-indigo-600 hover:underline px-2"
                      >
                        View
                      </button>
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
            <button className="text-sm px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50" onClick={() => setUploadTarget(null)}>
              Cancel
            </button>
            <button
              className="text-sm px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-40"
              disabled={!fileName.trim()}
              onClick={handleSubmit}
            >
              Confirm Submit
            </button>
          </div>
        }
      >
        {uploadTarget && (
          <div className="space-y-4">
            <div className="bg-slate-50 rounded-lg p-3 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Subject:</span>
                <span className="font-medium">{uploadTarget.subjectCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Max marks:</span>
                <span className="font-medium">{uploadTarget.maxMarks}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Due date:</span>
                <span className="font-medium text-amber-600">{uploadTarget.dueDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Window closes:</span>
                <span className="font-medium">{uploadTarget.submissionWindowClose}</span>
              </div>
            </div>

            <div className="border-2 border-dashed border-slate-200 rounded-xl p-5 text-center hover:border-indigo-300 transition-colors">
              <Upload size={20} className="mx-auto text-slate-300 mb-2" />
              <p className="text-sm text-slate-500 mb-3">Enter your submission file name</p>
              <Input
                placeholder="e.g. assignment_solution.zip"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                prefix={<Paperclip size={14} />}
              />
            </div>

            <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
              <p className="text-xs font-semibold text-blue-800 mb-1">Instructions</p>
              <p className="text-xs text-blue-700">{uploadTarget.instructions}</p>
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
                <p className="font-medium">{viewTarget.subjectCode}</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <p className="text-xs text-slate-500 mb-0.5">Type</p>
                <p className="font-medium capitalize">{viewTarget.type}</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <p className="text-xs text-slate-500 mb-0.5">Submitted At</p>
                <p className="font-medium">{viewTarget.submittedAt ?? "Not submitted"}</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <p className="text-xs text-slate-500 mb-0.5">Status</p>
                <div className="mt-0.5">{statusBadge(viewTarget.status)}</div>
              </div>
            </div>

            {viewTarget.fileName && (
              <div className="flex items-center gap-2 bg-slate-50 rounded-lg p-3 text-sm">
                <Paperclip size={14} className="text-slate-400" />
                <span className="font-medium text-slate-700">{viewTarget.fileName}</span>
              </div>
            )}

            {viewTarget.marksObtained !== undefined && (
              <div className={cn(
                "rounded-xl p-5 border",
                viewTarget.status === "published" ? "bg-emerald-50 border-emerald-200" : "bg-purple-50 border-purple-200"
              )}>
                <p className="text-xs font-semibold text-slate-600 mb-3">
                  {viewTarget.status === "published" ? "Published Result" : "Marks (Not yet published)"}
                </p>
                <div className="flex items-end gap-3 mb-3">
                  <span className="text-4xl font-bold text-slate-800">{viewTarget.marksObtained}</span>
                  <span className="text-slate-500 pb-1">/ {viewTarget.maxMarks}</span>
                  <span className="text-lg font-bold text-indigo-600 pb-0.5">
                    {Math.round((viewTarget.marksObtained / viewTarget.maxMarks) * 100)}%
                  </span>
                </div>
                <ProgressBar
                  value={viewTarget.marksObtained}
                  max={viewTarget.maxMarks}
                  color={
                    viewTarget.marksObtained / viewTarget.maxMarks >= 0.75 ? "green" :
                    viewTarget.marksObtained / viewTarget.maxMarks >= 0.5  ? "indigo" : "amber"
                  }
                />
                {viewTarget.remarks && (
                  <div className="mt-3 bg-white border rounded-lg p-3 text-xs text-slate-600 italic">
                    <p className="font-semibold text-slate-700 not-italic mb-1">Faculty Feedback:</p>
                    "{viewTarget.remarks}"
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Dialog>
    </div>
  );
}
