"use client";

import React, { useState } from "react";
import { PageHeader, SectionCard } from "@/components/ui/PageHeader";
import { StatusBadge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Tabs } from "@/components/ui/Tabs";
import { Button } from "@/components/ui/Button";
import { MOCK_TERMS } from "@/lib/constants";
import {
  SECTION_PERFORMANCE,
  SUBJECT_PERFORMANCE,
  HOD_FACULTY,
  EVALUATION_STATUS,
  HOD_ASSESSMENTS,
  STUDENT_SUBMISSIONS,
} from "@/lib/mock-hod";
import { Download, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

// ─── helpers ─────────────────────────────────────────────────────────────────

function scoreColor(v: number) {
  if (v >= 75) return "green";
  if (v >= 60) return "indigo";
  if (v >= 50) return "amber";
  return "red" as const;
}

function pctText(v: number) {
  if (v >= 80) return "text-emerald-700";
  if (v >= 65) return "text-indigo-600";
  return "text-amber-600";
}

const REPORT_TABS = [
  { key: "overview",    label: "Overview" },
  { key: "sections",    label: "Sections" },
  { key: "subjects",    label: "Subjects" },
  { key: "faculty",     label: "Faculty" },
  { key: "assessments", label: "Assessments" },
];

// ─── aggregate stats ─────────────────────────────────────────────────────────

const totalStudents    = SECTION_PERFORMANCE.reduce((s, x) => s + x.enrolled, 0);
const deptAvgScore     = Math.round(SECTION_PERFORMANCE.reduce((s, x) => s + x.avgScore, 0) / SECTION_PERFORMANCE.length);
const deptPassRate     = Math.round(SECTION_PERFORMANCE.reduce((s, x) => s + x.passRate, 0) / SECTION_PERFORMANCE.length);
const deptSubmitRate   = Math.round(SECTION_PERFORMANCE.reduce((s, x) => s + x.submissionRate, 0) / SECTION_PERFORMANCE.length);
const totalAssessments = HOD_ASSESSMENTS.length;
const gradedAll        = EVALUATION_STATUS.filter((e) => e.status === "complete").length;
const overdueCount     = EVALUATION_STATUS.filter((e) => e.status === "overdue").length;
const missingCount     = STUDENT_SUBMISSIONS.filter((s) => s.status === "missing").length;
const lateCount        = STUDENT_SUBMISSIONS.filter((s) => s.status === "late").length;

// Grade dist across all sections
const combinedGradeDist: Record<string, number> = {};
SECTION_PERFORMANCE.forEach((s) =>
  s.gradeDist.forEach((g) => {
    combinedGradeDist[g.grade] = (combinedGradeDist[g.grade] ?? 0) + g.count;
  })
);
const GRADE_ORDER = ["O", "A+", "A", "B+", "B", "C", "P", "F"];

// ─── page ─────────────────────────────────────────────────────────────────────

export default function HodReportsPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const activeTerm = MOCK_TERMS.find((t) => t.status === "active");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        subtitle={`${activeTerm?.label} · B.Tech CSE — Department Summary`}
      >
        <div className="flex items-center gap-2">
          {activeTerm && <StatusBadge status={activeTerm.status} />}
          <Button variant="outline" size="sm" icon={<Download className="w-3.5 h-3.5" />}>Export</Button>
        </div>
      </PageHeader>

      {/* KPI strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Students",    value: totalStudents,        sub: `${SECTION_PERFORMANCE.length} sections` },
          { label: "Dept Avg Score",    value: `${deptAvgScore}%`,   sub: "current term" },
          { label: "Dept Pass Rate",    value: `${deptPassRate}%`,   sub: "across all subjects" },
          { label: "Submission Rate",   value: `${deptSubmitRate}%`, sub: "assignments & quizzes" },
        ].map((card) => (
          <SectionCard key={card.label}>
            <p className="text-xs text-slate-500 font-medium">{card.label}</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">{card.value}</p>
            <p className="text-xs text-slate-400 mt-0.5">{card.sub}</p>
          </SectionCard>
        ))}
      </div>

      {/* Tabbed reports */}
      <SectionCard>
        <Tabs tabs={REPORT_TABS} active={activeTab} onChange={setActiveTab} className="mb-6" />

        {/* ── Overview ── */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Dept grade distribution */}
            <div>
              <p className="text-sm font-semibold text-slate-700 mb-3">Department-wide Grade Distribution</p>
              <div className="flex flex-wrap gap-3">
                {GRADE_ORDER.map((grade) => {
                  const count = combinedGradeDist[grade] ?? 0;
                  const pct = totalStudents > 0 ? Math.round((count / totalStudents) * 100) : 0;
                  return (
                    <div key={grade} className={cn(
                      "flex flex-col items-center rounded-xl border px-4 py-3 min-w-[60px]",
                      grade === "F" ? "border-red-200 bg-red-50" : "border-slate-200 bg-slate-50"
                    )}>
                      <span className={cn("text-sm font-bold", grade === "F" ? "text-red-700" : "text-slate-700")}>{grade}</span>
                      <span className="text-xl font-semibold text-slate-800 mt-0.5">{count}</span>
                      <span className="text-[10px] text-slate-400">{pct}%</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Section comparison */}
            <div>
              <p className="text-sm font-semibold text-slate-700 mb-3">Section Comparison</p>
              <div className="space-y-3">
                {SECTION_PERFORMANCE.map((s) => (
                  <div key={s.sectionId} className="grid grid-cols-[80px_1fr_60px_60px_60px] items-center gap-3">
                    <span className="text-sm font-medium text-slate-700">Section {s.sectionName}</span>
                    <ProgressBar value={s.avgScore} max={100} color={scoreColor(s.avgScore)} size="sm" />
                    <span className="text-xs text-slate-600 text-right">{s.avgScore}%</span>
                    <span className={cn("text-xs text-right", pctText(s.passRate))}>{s.passRate}% pass</span>
                    <span className="text-xs text-slate-400 text-right">{s.enrolled} students</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Assessment health */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: "Total Assessments", value: totalAssessments, color: "text-slate-700" },
                { label: "Fully Graded",      value: gradedAll,        color: "text-emerald-700" },
                { label: "Overdue",           value: overdueCount,     color: "text-red-700" },
                { label: "Missing Submissions", value: missingCount,   color: "text-amber-700" },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center">
                  <p className="text-xs text-slate-500">{item.label}</p>
                  <p className={cn("text-2xl font-bold mt-1", item.color)}>{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Sections ── */}
        {activeTab === "sections" && (
          <div className="space-y-5">
            {SECTION_PERFORMANCE.map((sec) => {
              const totalG = sec.gradeDist.reduce((s, g) => s + g.count, 0);
              return (
                <div key={sec.sectionId} className="rounded-xl border border-slate-200 overflow-hidden">
                  <div className="bg-slate-50 px-4 py-3 flex items-center justify-between border-b border-slate-100">
                    <div>
                      <span className="font-semibold text-slate-800">Section {sec.sectionName}</span>
                      <span className="ml-2 text-xs text-slate-500">{sec.program} · Year {sec.year} · Sem {sec.year * 2 - 1}</span>
                    </div>
                    <span className="text-xs text-slate-500">{sec.enrolled} students</span>
                  </div>
                  <div className="px-4 py-4 grid grid-cols-2 md:grid-cols-4 gap-4 border-b border-slate-100">
                    {[
                      { label: "Avg Score",   value: `${sec.avgScore}%`,        highlight: pctText(sec.avgScore) },
                      { label: "Pass Rate",   value: `${sec.passRate}%`,         highlight: pctText(sec.passRate) },
                      { label: "Submit Rate", value: `${sec.submissionRate}%`,   highlight: pctText(sec.submissionRate) },
                      { label: "Top / Low",  value: `${sec.topScore} / ${sec.bottomScore}`, highlight: "text-slate-700" },
                    ].map((stat) => (
                      <div key={stat.label} className="text-center">
                        <p className="text-xs text-slate-500">{stat.label}</p>
                        <p className={cn("text-lg font-bold mt-0.5", stat.highlight)}>{stat.value}</p>
                      </div>
                    ))}
                  </div>
                  <div className="px-4 py-3 flex flex-wrap gap-2">
                    {sec.gradeDist.map((g) => (
                      <div key={g.grade} className={cn(
                        "flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5",
                        g.grade === "F" ? "border-red-200 bg-red-50" : "border-slate-200 bg-slate-50"
                      )}>
                        <span className={cn("text-xs font-bold", g.grade === "F" ? "text-red-700" : "text-slate-700")}>{g.grade}</span>
                        <span className="text-xs text-slate-600">{g.count}</span>
                        <span className="text-[10px] text-slate-400">
                          ({totalG > 0 ? Math.round((g.count / totalG) * 100) : 0}%)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── Subjects ── */}
        {activeTab === "subjects" && (
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Subject</th>
                  <th className="text-left px-3 py-3 text-xs font-semibold text-slate-500">Faculty</th>
                  <th className="text-center px-3 py-3 text-xs font-semibold text-slate-500">Students</th>
                  <th className="text-left px-3 py-3 text-xs font-semibold text-slate-500 min-w-[130px]">Avg Score</th>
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
                      <div className="text-xs text-slate-400">{s.subjectName}</div>
                    </td>
                    <td className="px-3 py-3 text-xs text-slate-600 whitespace-nowrap">{s.facultyName}</td>
                    <td className="px-3 py-3 text-center text-slate-600">{s.totalStudents}</td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <ProgressBar value={s.avgScore} max={100} color={scoreColor(s.avgScore)} size="sm" />
                        <span className="text-xs shrink-0 text-slate-600">{s.avgScore}%</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <span className={cn("text-xs font-medium", pctText(s.passRate))}>{s.passRate}%</span>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <span className={cn("text-xs font-medium", pctText(s.submissionRate))}>{s.submissionRate}%</span>
                    </td>
                    <td className="px-3 py-3 text-center text-slate-600 text-xs">
                      {s.completedAssessments}/{s.totalAssessments}
                    </td>
                    <td className="px-3 py-3 text-center">
                      <span className={cn(
                        "inline-flex px-2 py-0.5 rounded-full text-xs font-medium border",
                        s.gradingStatus === "complete"
                          ? "text-emerald-700 bg-emerald-50 border-emerald-200"
                          : s.gradingStatus === "partial"
                          ? "text-indigo-700 bg-indigo-50 border-indigo-200"
                          : "text-slate-500 bg-slate-50 border-slate-200"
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

        {/* ── Faculty ── */}
        {activeTab === "faculty" && (
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Faculty</th>
                  <th className="text-center px-3 py-3 text-xs font-semibold text-slate-500">Subjects</th>
                  <th className="text-center px-3 py-3 text-xs font-semibold text-slate-500">Students</th>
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
                      <div className="text-xs text-slate-400">{f.designation}</div>
                    </td>
                    <td className="px-3 py-3 text-center text-slate-600">{f.subjectsAssigned}</td>
                    <td className="px-3 py-3 text-center text-slate-600">{f.totalStudents}</td>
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
                        "inline-flex px-2 py-0.5 rounded-full text-xs font-medium border",
                        f.status === "active"
                          ? "text-emerald-700 bg-emerald-50 border-emerald-200"
                          : "text-amber-700 bg-amber-50 border-amber-200"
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

        {/* ── Assessments ── */}
        {activeTab === "assessments" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: "Total",       value: HOD_ASSESSMENTS.length, color: "text-slate-700" },
                { label: "Approved",    value: HOD_ASSESSMENTS.filter((a) => a.approvalStatus === "approved").length, color: "text-emerald-700" },
                { label: "Pending",     value: HOD_ASSESSMENTS.filter((a) => a.approvalStatus === "pending").length,  color: "text-amber-700" },
                { label: "Rejected",    value: HOD_ASSESSMENTS.filter((a) => a.approvalStatus === "rejected").length, color: "text-red-700" },
              ].map((card) => (
                <div key={card.label} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center">
                  <p className="text-xs text-slate-500">{card.label}</p>
                  <p className={cn("text-2xl font-bold mt-1", card.color)}>{card.value}</p>
                </div>
              ))}
            </div>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Assessment</th>
                    <th className="text-left px-3 py-3 text-xs font-semibold text-slate-500">Faculty</th>
                    <th className="text-center px-3 py-3 text-xs font-semibold text-slate-500">Type</th>
                    <th className="text-center px-3 py-3 text-xs font-semibold text-slate-500">Max Marks</th>
                    <th className="text-center px-3 py-3 text-xs font-semibold text-slate-500">Due</th>
                    <th className="text-center px-3 py-3 text-xs font-semibold text-slate-500">Submissions</th>
                    <th className="text-center px-3 py-3 text-xs font-semibold text-slate-500">Approval</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {HOD_ASSESSMENTS.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-800">{a.title}</div>
                        <div className="text-xs text-slate-400">{a.subjectCode} · Wk {a.weekNumber}</div>
                      </td>
                      <td className="px-3 py-3 text-xs text-slate-600 whitespace-nowrap">{a.facultyName}</td>
                      <td className="px-3 py-3 text-center">
                        <span className="text-xs capitalize text-slate-600">{a.type}</span>
                      </td>
                      <td className="px-3 py-3 text-center text-slate-600">{a.maxMarks}</td>
                      <td className="px-3 py-3 text-center text-slate-500 text-xs whitespace-nowrap">{a.dueDate}</td>
                      <td className="px-3 py-3 text-center text-slate-600">
                        <span className="font-medium">{a.submissionsReceived}</span>
                        <span className="text-slate-400">/{a.totalStudents}</span>
                      </td>
                      <td className="px-3 py-3 text-center">
                        <span className={cn(
                          "inline-flex px-2 py-0.5 rounded-full text-xs font-medium border",
                          a.approvalStatus === "approved" ? "text-emerald-700 bg-emerald-50 border-emerald-200" :
                          a.approvalStatus === "pending"  ? "text-amber-700 bg-amber-50 border-amber-200" :
                                                            "text-red-700 bg-red-50 border-red-200"
                        )}>
                          {a.approvalStatus.charAt(0).toUpperCase() + a.approvalStatus.slice(1)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </SectionCard>
    </div>
  );
}
