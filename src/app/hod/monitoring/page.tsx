"use client";

import React, { useState } from "react";
import { PageHeader, SectionCard } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Tabs } from "@/components/ui/Tabs";
import { MOCK_TERMS } from "@/lib/constants";
import {
  EVALUATION_STATUS,
  HOD_FACULTY,
  SUBJECT_PERFORMANCE,
  STUDENT_SUBMISSIONS,
  SECTION_PERFORMANCE,
} from "@/lib/mock-hod";
import { AlertTriangle, CheckCircle2, Clock, XCircle, Activity, Users, BookOpen, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/Badge";

// ─── helpers ────────────────────────────────────────────────────────────────

function evalStatusColor(status: string) {
  switch (status) {
    case "complete":    return "text-emerald-700 bg-emerald-50 border-emerald-200";
    case "in-progress": return "text-indigo-700 bg-indigo-50 border-indigo-200";
    case "not-started": return "text-slate-600 bg-slate-50 border-slate-200";
    case "overdue":     return "text-red-700 bg-red-50 border-red-200";
    default:            return "text-slate-600 bg-slate-50 border-slate-200";
  }
}

function evalStatusLabel(status: string) {
  switch (status) {
    case "complete":    return "Complete";
    case "in-progress": return "In Progress";
    case "not-started": return "Not Started";
    case "overdue":     return "Overdue";
    default:            return status;
  }
}

function evalStatusIcon(status: string) {
  switch (status) {
    case "complete":    return <CheckCircle2 size={13} className="text-emerald-600" />;
    case "in-progress": return <Clock size={13} className="text-indigo-600" />;
    case "not-started": return <Clock size={13} className="text-slate-400" />;
    case "overdue":     return <XCircle size={13} className="text-red-600" />;
    default:            return null;
  }
}

function gradingStatusColor(s: string) {
  if (s === "complete")    return "text-emerald-700 bg-emerald-50 border-emerald-200";
  if (s === "partial")     return "text-indigo-700 bg-indigo-50 border-indigo-200";
  return "text-slate-500 bg-slate-50 border-slate-200";
}

const SUB_TABS = [
  { key: "evaluations", label: "Evaluation Status" },
  { key: "faculty",     label: "Faculty Activity" },
  { key: "subjects",    label: "Subject Performance" },
  { key: "submissions", label: "Student Submissions" },
  { key: "sections",    label: "Section Overview" },
];

const EVAL_FILTER_TABS = [
  { key: "all",         label: "All" },
  { key: "overdue",     label: "Overdue" },
  { key: "in-progress", label: "In Progress" },
  { key: "complete",    label: "Complete" },
  { key: "not-started", label: "Not Started" },
];

// ─── summary counts ──────────────────────────────────────────────────────────

const evalCounts = {
  complete:   EVALUATION_STATUS.filter((e) => e.status === "complete").length,
  inProgress: EVALUATION_STATUS.filter((e) => e.status === "in-progress").length,
  notStarted: EVALUATION_STATUS.filter((e) => e.status === "not-started").length,
  overdue:    EVALUATION_STATUS.filter((e) => e.status === "overdue").length,
};

// ─── page ────────────────────────────────────────────────────────────────────

export default function HodMonitoringPage() {
  const [activeTab,  setActiveTab]  = useState("evaluations");
  const [evalFilter, setEvalFilter] = useState("all");
  const activeTerm = MOCK_TERMS.find((t) => t.status === "active");

  const filteredEvals = evalFilter === "all"
    ? EVALUATION_STATUS
    : EVALUATION_STATUS.filter((e) => e.status === evalFilter);

  const missedSubmissions = STUDENT_SUBMISSIONS.filter((s) => s.status === "missing");
  const lateSubmissions   = STUDENT_SUBMISSIONS.filter((s) => s.status === "late");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Monitoring"
        subtitle={`${activeTerm?.label} · Evaluation & Performance Tracking`}
      >
        {activeTerm && <StatusBadge status={activeTerm.status} />}
      </PageHeader>

      {/* Alert banners */}
      {evalCounts.overdue > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex items-center gap-3">
          <AlertTriangle size={15} className="text-red-600 shrink-0" />
          <span className="text-sm text-red-800">
            <strong>{evalCounts.overdue}</strong> assessment{evalCounts.overdue > 1 ? "s are" : " is"} overdue and have not been graded.
            Immediate faculty follow-up required.
          </span>
        </div>
      )}

      {/* Summary stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Complete",    count: evalCounts.complete,   icon: <CheckCircle2 size={18} />, color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: "In Progress", count: evalCounts.inProgress, icon: <Clock size={18} />,       color: "text-indigo-600",  bg: "bg-indigo-50"  },
          { label: "Not Started", count: evalCounts.notStarted, icon: <Clock size={18} />,       color: "text-slate-500",   bg: "bg-slate-100"  },
          { label: "Overdue",     count: evalCounts.overdue,    icon: <XCircle size={18} />,     color: "text-red-600",     bg: "bg-red-50"     },
        ].map((card) => (
          <SectionCard key={card.label}>
            <div className="flex items-center gap-3">
              <div className={cn("p-2 rounded-lg", card.bg, card.color)}>{card.icon}</div>
              <div>
                <p className="text-xs text-slate-500 font-medium">{card.label}</p>
                <p className="text-2xl font-bold text-slate-800">{card.count}</p>
              </div>
            </div>
          </SectionCard>
        ))}
      </div>

      {/* Progress bar overview */}
      <SectionCard title="Overall Grading Progress" subtitle="Across all assessments this term">
        <div className="flex h-3 rounded-full overflow-hidden bg-slate-100">
          {[
            { count: evalCounts.complete,   color: "bg-emerald-500" },
            { count: evalCounts.inProgress, color: "bg-indigo-400"  },
            { count: evalCounts.notStarted, color: "bg-slate-300"   },
            { count: evalCounts.overdue,    color: "bg-red-500"     },
          ].map((seg, i) => (
            <div key={i} className={seg.color} style={{ flex: seg.count }} />
          ))}
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-1.5 mt-3">
          {[
            { label: "Complete",    count: evalCounts.complete,   dot: "bg-emerald-500" },
            { label: "In Progress", count: evalCounts.inProgress, dot: "bg-indigo-400"  },
            { label: "Not Started", count: evalCounts.notStarted, dot: "bg-slate-300"   },
            { label: "Overdue",     count: evalCounts.overdue,    dot: "bg-red-500"     },
          ].map((l) => (
            <div key={l.label} className="flex items-center gap-1.5 text-xs text-slate-600">
              <span className={cn("w-2.5 h-2.5 rounded-full", l.dot)} />
              <span>{l.label}</span>
              <span className="font-semibold text-slate-800">({l.count})</span>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Tabbed detail sections */}
      <SectionCard>
        <Tabs tabs={SUB_TABS} active={activeTab} onChange={setActiveTab} className="mb-6" />

        {/* ── Evaluation Status Tab ── */}
        {activeTab === "evaluations" && (
          <div className="space-y-4">
            <Tabs tabs={EVAL_FILTER_TABS} active={evalFilter} onChange={setEvalFilter} className="mb-2" />
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Assessment</th>
                    <th className="text-left px-3 py-3 text-xs font-semibold text-slate-500">Faculty</th>
                    <th className="text-center px-3 py-3 text-xs font-semibold text-slate-500">Due</th>
                    <th className="text-center px-3 py-3 text-xs font-semibold text-slate-500">Submitted</th>
                    <th className="text-left px-3 py-3 text-xs font-semibold text-slate-500 min-w-[140px]">Graded</th>
                    <th className="text-center px-3 py-3 text-xs font-semibold text-slate-500">Missed</th>
                    <th className="text-center px-3 py-3 text-xs font-semibold text-slate-500">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredEvals.map((e) => {
                    const pct = e.totalSubmissions > 0
                      ? Math.round((e.gradedCount / e.totalSubmissions) * 100)
                      : 0;
                    return (
                      <tr key={e.assessmentId} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="font-medium text-slate-800">{e.assessmentTitle}</div>
                          <div className="text-xs text-slate-400 mt-0.5">{e.subjectCode}</div>
                        </td>
                        <td className="px-3 py-3 text-slate-600 text-xs whitespace-nowrap">{e.facultyName}</td>
                        <td className="px-3 py-3 text-center text-slate-500 text-xs whitespace-nowrap">{e.dueDate}</td>
                        <td className="px-3 py-3 text-center text-slate-700 font-medium">{e.totalSubmissions}</td>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-2">
                            <ProgressBar
                              value={pct}
                              max={100}
                              color={pct === 100 ? "green" : pct > 50 ? "indigo" : "amber"}
                              size="sm"
                            />
                            <span className="text-xs text-slate-600 shrink-0 w-16">
                              {e.gradedCount}/{e.totalSubmissions}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-center">
                          <span className={cn(
                            "text-xs font-medium",
                            e.missedCount > 5 ? "text-red-600" : e.missedCount > 0 ? "text-amber-600" : "text-slate-400"
                          )}>
                            {e.missedCount}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-center">
                          <span className={cn(
                            "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border",
                            evalStatusColor(e.status)
                          )}>
                            {evalStatusIcon(e.status)}
                            {evalStatusLabel(e.status)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredEvals.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-400 text-sm">
                        No evaluations match this filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Faculty Activity Tab ── */}
        {activeTab === "faculty" && (
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Faculty</th>
                  <th className="text-center px-3 py-3 text-xs font-semibold text-slate-500">Created</th>
                  <th className="text-center px-3 py-3 text-xs font-semibold text-slate-500">Graded</th>
                  <th className="text-left px-3 py-3 text-xs font-semibold text-slate-500 min-w-[140px]">Completion</th>
                  <th className="text-center px-3 py-3 text-xs font-semibold text-slate-500">Avg Delay</th>
                  <th className="text-center px-3 py-3 text-xs font-semibold text-slate-500">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {HOD_FACULTY.map((f) => (
                  <tr key={f.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-800">{f.name}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{f.designation}</div>
                    </td>
                    <td className="px-3 py-3 text-center text-slate-600">{f.assessmentsCreated}</td>
                    <td className="px-3 py-3 text-center text-slate-600">{f.assessmentsGraded}</td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <ProgressBar
                          value={f.completionRate}
                          max={100}
                          color={f.completionRate === 100 ? "green" : f.completionRate >= 75 ? "indigo" : "amber"}
                          size="sm"
                        />
                        <span className="text-xs shrink-0 text-slate-600">{f.completionRate}%</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <span className={cn(
                        "text-xs font-medium",
                        f.avgDelayDays >= 3 ? "text-red-600" : f.avgDelayDays >= 1.5 ? "text-amber-600" : "text-emerald-600"
                      )}>
                        {f.avgDelayDays}d
                      </span>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <span className={cn(
                        "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border",
                        f.status === "active" ? "text-emerald-700 bg-emerald-50 border-emerald-200" : "text-amber-700 bg-amber-50 border-amber-200"
                      )}>
                        {f.status === "active" ? "Active" : "On Leave"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ── Subject Performance Tab ── */}
        {activeTab === "subjects" && (
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Subject</th>
                  <th className="text-left px-3 py-3 text-xs font-semibold text-slate-500">Faculty</th>
                  <th className="text-center px-3 py-3 text-xs font-semibold text-slate-500">Students</th>
                  <th className="text-left px-3 py-3 text-xs font-semibold text-slate-500 min-w-[120px]">Avg Score</th>
                  <th className="text-center px-3 py-3 text-xs font-semibold text-slate-500">Pass Rate</th>
                  <th className="text-center px-3 py-3 text-xs font-semibold text-slate-500">Submit Rate</th>
                  <th className="text-center px-3 py-3 text-xs font-semibold text-slate-500">Assessments</th>
                  <th className="text-center px-3 py-3 text-xs font-semibold text-slate-500">Grading</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {SUBJECT_PERFORMANCE.map((s) => (
                  <tr key={s.subjectId} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-800">{s.subjectCode}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{s.subjectName}</div>
                    </td>
                    <td className="px-3 py-3 text-xs text-slate-600 whitespace-nowrap">{s.facultyName}</td>
                    <td className="px-3 py-3 text-center text-slate-600">{s.totalStudents}</td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <ProgressBar
                          value={s.avgScore}
                          max={100}
                          color={s.avgScore >= 75 ? "green" : s.avgScore >= 60 ? "indigo" : "amber"}
                          size="sm"
                        />
                        <span className="text-xs shrink-0 text-slate-600">{s.avgScore}%</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <span className={cn("text-xs font-medium", s.passRate >= 90 ? "text-emerald-700" : s.passRate >= 80 ? "text-indigo-600" : "text-amber-600")}>
                        {s.passRate}%
                      </span>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <span className={cn("text-xs font-medium", s.submissionRate >= 90 ? "text-emerald-700" : "text-amber-600")}>
                        {s.submissionRate}%
                      </span>
                    </td>
                    <td className="px-3 py-3 text-center text-slate-600 text-xs">
                      {s.completedAssessments}/{s.totalAssessments}
                    </td>
                    <td className="px-3 py-3 text-center">
                      <span className={cn(
                        "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border",
                        gradingStatusColor(s.gradingStatus)
                      )}>
                        {s.gradingStatus === "complete" ? "Complete" : s.gradingStatus === "partial" ? "Partial" : "Not Started"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ── Student Submissions Tab ── */}
        {activeTab === "submissions" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 flex items-center gap-3">
                <XCircle size={18} className="text-red-500 shrink-0" />
                <div>
                  <p className="text-xs text-red-600 font-medium">Missing Submissions</p>
                  <p className="text-xl font-bold text-red-700">{missedSubmissions.length}</p>
                </div>
              </div>
              <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 flex items-center gap-3">
                <Clock size={18} className="text-amber-500 shrink-0" />
                <div>
                  <p className="text-xs text-amber-600 font-medium">Late Submissions</p>
                  <p className="text-xl font-bold text-amber-700">{lateSubmissions.length}</p>
                </div>
              </div>
            </div>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Student</th>
                    <th className="text-left px-3 py-3 text-xs font-semibold text-slate-500">Section</th>
                    <th className="text-left px-3 py-3 text-xs font-semibold text-slate-500">Assessment</th>
                    <th className="text-center px-3 py-3 text-xs font-semibold text-slate-500">Submitted At</th>
                    <th className="text-center px-3 py-3 text-xs font-semibold text-slate-500">Marks</th>
                    <th className="text-center px-3 py-3 text-xs font-semibold text-slate-500">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {STUDENT_SUBMISSIONS.map((sub) => (
                    <tr key={sub.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-800">{sub.studentName}</div>
                        <div className="text-xs text-slate-400">{sub.enrollmentNo}</div>
                      </td>
                      <td className="px-3 py-3 text-slate-600 text-xs">Sec {sub.sectionName}</td>
                      <td className="px-3 py-3">
                        <div className="text-slate-700">{sub.assessmentTitle}</div>
                        <div className="text-xs text-slate-400">{sub.subjectCode}</div>
                      </td>
                      <td className="px-3 py-3 text-center text-slate-500 text-xs">
                        {sub.submittedAt ?? <span className="text-red-500 font-medium">—</span>}
                      </td>
                      <td className="px-3 py-3 text-center text-slate-600 text-xs">
                        {sub.marksObtained !== null
                          ? `${sub.marksObtained}/${sub.maxMarks}`
                          : <span className="text-slate-400">—</span>
                        }
                      </td>
                      <td className="px-3 py-3 text-center">
                        <span className={cn(
                          "inline-flex px-2 py-0.5 rounded-full text-xs font-medium border",
                          sub.status === "graded"    ? "text-emerald-700 bg-emerald-50 border-emerald-200" :
                          sub.status === "submitted" ? "text-indigo-700 bg-indigo-50 border-indigo-200"   :
                          sub.status === "late"      ? "text-amber-700 bg-amber-50 border-amber-200"      :
                                                       "text-red-700 bg-red-50 border-red-200"
                        )}>
                          {sub.status.charAt(0).toUpperCase() + sub.status.slice(1)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Section Overview Tab ── */}
        {activeTab === "sections" && (
          <div className="space-y-4">
            {SECTION_PERFORMANCE.map((sec) => {
              const totalGrades = sec.gradeDist.reduce((s, g) => s + g.count, 0);
              return (
                <SectionCard key={sec.sectionId} title={`Section ${sec.sectionName} — ${sec.program}`}>
                  <div className="grid grid-cols-4 gap-4 mb-4">
                    {[
                      { label: "Enrolled",    value: sec.enrolled,          },
                      { label: "Avg Score",   value: `${sec.avgScore}%`,    },
                      { label: "Pass Rate",   value: `${sec.passRate}%`,    },
                      { label: "Submit Rate", value: `${sec.submissionRate}%` },
                    ].map((stat) => (
                      <div key={stat.label} className="rounded-lg bg-slate-50 px-3 py-2.5 text-center">
                        <p className="text-xs text-slate-500">{stat.label}</p>
                        <p className="text-lg font-bold text-slate-800 mt-0.5">{stat.value}</p>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wide">Grade Distribution</p>
                  <div className="flex flex-wrap gap-2">
                    {sec.gradeDist.map((g) => (
                      <div key={g.grade} className="flex flex-col items-center rounded-lg border border-slate-200 px-3 py-2 min-w-[48px]">
                        <span className="text-xs font-bold text-slate-700">{g.grade}</span>
                        <span className="text-lg font-semibold text-slate-800">{g.count}</span>
                        <span className="text-[10px] text-slate-400">
                          {totalGrades > 0 ? Math.round((g.count / totalGrades) * 100) : 0}%
                        </span>
                      </div>
                    ))}
                  </div>
                </SectionCard>
              );
            })}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
