"use client";

import { useState } from "react";
import { Search, Clock, CheckCircle2, AlertTriangle, XCircle, ThumbsUp, ThumbsDown } from "lucide-react";
import { SectionCard } from "@/components/ui/PageHeader";
import { Tabs } from "@/components/ui/Tabs";
import { Badge } from "@/components/ui/Badge";
import { FACULTY_SUBMISSIONS, FACULTY_ASSESSMENTS, MY_SECTIONS, CURRENT_WEEK } from "@/lib/mock-faculty";
import type { FacultySubmission, SubmissionStatus, LatePolicy } from "@/lib/mock-faculty";
import { cn } from "@/lib/utils";

const STATUS_TABS = [
  { key: "all",       label: "All" },
  { key: "submitted", label: "Submitted" },
  { key: "late",      label: "Late" },
  { key: "evaluated", label: "Evaluated" },
  { key: "published", label: "Published" },
  { key: "missing",   label: "Missing" },
];

function subStatusBadge(s: SubmissionStatus, isLate?: boolean) {
  if (s === "published")  return <Badge variant="success" size="sm" dot>Published</Badge>;
  if (s === "evaluated")  return <Badge variant="purple"  size="sm" dot>Evaluated</Badge>;
  if (isLate && (s === "late" || s === "submitted"))
                          return <Badge variant="warning" size="sm" dot>Late</Badge>;
  if (s === "submitted")  return <Badge variant="info"    size="sm" dot>Submitted</Badge>;
  if (s === "pending")    return <Badge variant="neutral" size="sm">Pending</Badge>;
  if (s === "missing")    return <Badge variant="danger"  size="sm" dot>Missing</Badge>;
  return null;
}

function latePolicyBadge(p: LatePolicy | null) {
  if (!p) return null;
  if (p === "allowed")         return <Badge variant="success" size="sm">Allowed</Badge>;
  if (p === "rejected")        return <Badge variant="danger"  size="sm">Rejected</Badge>;
  if (p === "pending_review")  return <Badge variant="warning" size="sm" dot>Review Needed</Badge>;
  return null;
}

export default function FacultySubmissionsPage() {
  const [activeTab, setActiveTab]     = useState("all");
  const [search, setSearch]           = useState("");
  const [weekFilter, setWeekFilter]   = useState("all");
  const [sectionFilter, setSectionFilter] = useState("all");

  const [submissions, setSubmissions] = useState(FACULTY_SUBMISSIONS);

  // ── Filter ────────────────────────────────────────────────────────────────
  const filtered = submissions.filter((s) => {
    const tabMatch =
      activeTab === "all" ||
      (activeTab === "late"      && s.isLate) ||
      (activeTab === "submitted" && s.status === "submitted" && !s.isLate) ||
      s.status === activeTab;

    const weekMatch  = weekFilter === "all" || String(s.weekNumber) === weekFilter;
    const secMatch   = sectionFilter === "all" || s.sectionId === sectionFilter;
    const srcMatch   =
      s.studentName.toLowerCase().includes(search.toLowerCase()) ||
      s.enrollmentNo.toLowerCase().includes(search.toLowerCase()) ||
      s.assessmentTitle.toLowerCase().includes(search.toLowerCase()) ||
      s.subjectCode.toLowerCase().includes(search.toLowerCase());

    return tabMatch && weekMatch && secMatch && srcMatch;
  });

  // ── Counts ────────────────────────────────────────────────────────────────
  const counts = {
    all:       submissions.length,
    submitted: submissions.filter((s) => s.status === "submitted" && !s.isLate).length,
    late:      submissions.filter((s) => s.isLate).length,
    evaluated: submissions.filter((s) => s.status === "evaluated").length,
    published: submissions.filter((s) => s.status === "published").length,
    missing:   submissions.filter((s) => s.status === "missing").length,
  };

  // ── Late policy update ────────────────────────────────────────────────────
  function setLatePolicy(id: string, policy: LatePolicy) {
    setSubmissions((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, latePolicy: policy, status: policy === "rejected" ? "missing" : s.status }
          : s
      )
    );
  }

  const activeWeeks = [...new Set(FACULTY_ASSESSMENTS.map((a) => a.weekNumber))].sort((a, b) => a - b);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Submissions</h1>
        <p className="text-sm text-slate-500 mt-0.5">Track and manage student submissions for all assessments.</p>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
        {[
          { label: "Submitted",  count: counts.submitted, color: "text-blue-700 bg-blue-50 border-blue-200" },
          { label: "Late",       count: counts.late,      color: "text-amber-700 bg-amber-50 border-amber-200" },
          { label: "Evaluated",  count: counts.evaluated, color: "text-purple-700 bg-purple-50 border-purple-200" },
          { label: "Published",  count: counts.published, color: "text-emerald-700 bg-emerald-50 border-emerald-200" },
          { label: "Missing",    count: counts.missing,   color: "text-red-700 bg-red-50 border-red-200" },
          { label: "Total",      count: counts.all,       color: "text-slate-700 bg-slate-50 border-slate-200" },
        ].map((c) => (
          <div key={c.label} className={`border rounded-xl p-3 text-center ${c.color}`}>
            <div className="text-xl font-bold">{c.count}</div>
            <div className="text-xs mt-0.5 font-medium">{c.label}</div>
          </div>
        ))}
      </div>

      {/* Late submissions needing review */}
      {submissions.filter((s) => s.latePolicy === "pending_review").length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-center gap-3">
          <AlertTriangle size={14} className="text-amber-600 shrink-0" />
          <span className="text-sm text-amber-800">
            <strong>{submissions.filter((s) => s.latePolicy === "pending_review").length}</strong> late submission(s) need your review. Use the <em>Late</em> tab to allow or reject.
          </span>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-44">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="w-full pl-8 pr-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200"
            placeholder="Search student, assessment, subject…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none"
          value={weekFilter}
          onChange={(e) => setWeekFilter(e.target.value)}
        >
          <option value="all">All Weeks</option>
          {activeWeeks.map((w) => (
            <option key={w} value={String(w)}>
              {w === 11 ? "Assessment Week" : `Week ${w}`}{w === CURRENT_WEEK ? " (current)" : ""}
            </option>
          ))}
        </select>
        <select
          className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none"
          value={sectionFilter}
          onChange={(e) => setSectionFilter(e.target.value)}
        >
          <option value="all">All Sections</option>
          {MY_SECTIONS.map((s) => (
            <option key={s.id} value={s.id}>Section {s.name}</option>
          ))}
        </select>
      </div>

      <Tabs
        tabs={STATUS_TABS.map((t) => ({ ...t, badge: counts[t.key as keyof typeof counts] }))}
        active={activeTab}
        onChange={setActiveTab}
      />

      <SectionCard
        title={`${activeTab === "all" ? "All" : activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Submissions`}
        subtitle={`${filtered.length} record${filtered.length !== 1 ? "s" : ""}`}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left font-medium text-slate-500 pb-2 pr-4">Student</th>
                <th className="text-left font-medium text-slate-500 pb-2 px-2">Assessment</th>
                <th className="text-center font-medium text-slate-500 pb-2 px-2">Sec</th>
                <th className="text-center font-medium text-slate-500 pb-2 px-2">Wk</th>
                <th className="text-center font-medium text-slate-500 pb-2 px-2">Submitted At</th>
                <th className="text-center font-medium text-slate-500 pb-2 px-2">Status</th>
                {activeTab === "late" && (
                  <th className="text-center font-medium text-slate-500 pb-2 px-2">Late Policy</th>
                )}
                <th className="text-center font-medium text-slate-500 pb-2 pl-2">Marks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((s) => (
                <tr key={s.id} className={cn("hover:bg-slate-50 transition-colors", s.isLate && s.latePolicy === "pending_review" && "bg-amber-50/40")}>
                  <td className="py-3 pr-4">
                    <div className="font-medium text-slate-800">{s.studentName}</div>
                    <div className="text-xs text-slate-400">{s.enrollmentNo}</div>
                  </td>
                  <td className="py-3 px-2">
                    <div className="text-slate-700">{s.assessmentTitle}</div>
                    <div className="text-xs text-slate-400">{s.subjectCode}</div>
                  </td>
                  <td className="py-3 px-2 text-center">
                    <span className="text-xs text-slate-600">{s.sectionName}</span>
                  </td>
                  <td className="py-3 px-2 text-center">
                    <span className="text-xs bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-full">
                      {s.weekNumber === 11 ? "A" : `W${s.weekNumber}`}
                    </span>
                  </td>
                  <td className="py-3 px-2 text-center text-xs text-slate-500">
                    {s.submittedAt ?? <span className="text-slate-300 italic">—</span>}
                  </td>
                  <td className="py-3 px-2 text-center">{subStatusBadge(s.status, s.isLate)}</td>
                  {activeTab === "late" && (
                    <td className="py-3 px-2">
                      {s.isLate && (
                        <div className="flex items-center justify-center gap-1.5">
                          {s.latePolicy === "pending_review" ? (
                            <>
                              <button
                                onClick={() => setLatePolicy(s.id, "allowed")}
                                className="flex items-center gap-1 text-xs text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2 py-1 rounded-md transition-colors"
                              >
                                <ThumbsUp size={11} /> Allow
                              </button>
                              <button
                                onClick={() => setLatePolicy(s.id, "rejected")}
                                className="flex items-center gap-1 text-xs text-red-700 bg-red-50 hover:bg-red-100 px-2 py-1 rounded-md transition-colors"
                              >
                                <ThumbsDown size={11} /> Reject
                              </button>
                            </>
                          ) : (
                            latePolicyBadge(s.latePolicy)
                          )}
                        </div>
                      )}
                    </td>
                  )}
                  <td className="py-3 pl-2 text-center">
                    {s.marksObtained !== null ? (
                      <span className="font-medium text-slate-700">
                        {s.marksObtained}
                        <span className="text-slate-400 font-normal">/{FACULTY_ASSESSMENTS.find((a) => a.id === s.assessmentId)?.maxMarks ?? "?"}</span>
                      </span>
                    ) : (
                      <span className="text-slate-300 text-xs">—</span>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={activeTab === "late" ? 9 : 8} className="py-10 text-center text-slate-400 text-sm">No submissions found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}
