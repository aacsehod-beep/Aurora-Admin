"use client";

import { Users2, BookMarked, ClipboardCheck, TrendingUp, AlertTriangle, ArrowRight } from "lucide-react";
import Link from "next/link";
import { StatCard } from "@/components/ui/StatCard";
import { SectionCard } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import {
  HOD_FACULTY,
  HOD_SECTIONS,
  HOD_ASSESSMENTS,
  EVALUATION_STATUS,
  SECTION_PERFORMANCE,
  SUBJECT_ASSIGNMENTS,
} from "@/lib/mock-hod";

export default function HodDashboardPage() {
  const totalStudents = HOD_SECTIONS.reduce((s, sec) => s + sec.enrolled, 0);
  const pendingApprovals = HOD_ASSESSMENTS.filter((a) => a.approvalStatus === "pending").length;
  const unassigned = SUBJECT_ASSIGNMENTS.filter((s) => !s.facultyId).length;
  const overdueEvals = EVALUATION_STATUS.filter((e) => e.status === "overdue").length;
  const avgScore = Math.round(
    SECTION_PERFORMANCE.reduce((s, p) => s + p.avgScore, 0) / SECTION_PERFORMANCE.length
  );

  const evalSummary = {
    complete:    EVALUATION_STATUS.filter((e) => e.status === "complete").length,
    inProgress:  EVALUATION_STATUS.filter((e) => e.status === "in-progress").length,
    notStarted:  EVALUATION_STATUS.filter((e) => e.status === "not-started").length,
    overdue:     EVALUATION_STATUS.filter((e) => e.status === "overdue").length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">HOD Dashboard</h1>
        <p className="text-sm text-slate-500 mt-0.5">Department overview — Computer Science & Engineering</p>
      </div>

      {/* Alert banners */}
      {(pendingApprovals > 0 || unassigned > 0 || overdueEvals > 0) && (
        <div className="space-y-2">
          {pendingApprovals > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AlertTriangle size={15} className="text-amber-600 shrink-0" />
                <span className="text-sm text-amber-800">
                  <strong>{pendingApprovals}</strong> assessment{pendingApprovals > 1 ? "s" : ""} pending your approval.
                </span>
              </div>
              <Link href="/hod/assessments" className="text-xs font-medium text-amber-700 flex items-center gap-1 hover:underline">
                Review <ArrowRight size={12} />
              </Link>
            </div>
          )}
          {unassigned > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AlertTriangle size={15} className="text-red-600 shrink-0" />
                <span className="text-sm text-red-800">
                  <strong>{unassigned}</strong> subject{unassigned > 1 ? "s" : ""} without faculty assignment.
                </span>
              </div>
              <Link href="/hod/subjects" className="text-xs font-medium text-red-700 flex items-center gap-1 hover:underline">
                Assign <ArrowRight size={12} />
              </Link>
            </div>
          )}
          {overdueEvals > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AlertTriangle size={15} className="text-red-600 shrink-0" />
                <span className="text-sm text-red-800">
                  <strong>{overdueEvals}</strong> overdue evaluation{overdueEvals > 1 ? "s" : ""} require attention.
                </span>
              </div>
              <Link href="/hod/monitoring" className="text-xs font-medium text-red-700 flex items-center gap-1 hover:underline">
                View <ArrowRight size={12} />
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Faculty Members"  value={HOD_FACULTY.length}   icon={<Users2 size={18} />} />
        <StatCard label="Total Students"   value={totalStudents}         icon={<Users2 size={18} />} />
        <StatCard label="Pending Approvals" value={pendingApprovals}     icon={<ClipboardCheck size={18} />} trend={pendingApprovals > 0 ? "up" : undefined} />
        <StatCard label="Dept Avg Score"   value={`${avgScore}%`}        icon={<TrendingUp size={18} />} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Section Performance */}
        <SectionCard
          title="Section Performance"
          subtitle="Current semester averages"
          action={
            <Link href="/hod/reports" className="text-xs text-indigo-600 hover:underline flex items-center gap-1">
              Full Report <ArrowRight size={11} />
            </Link>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left font-medium text-slate-500 pb-2">Section</th>
                  <th className="text-center font-medium text-slate-500 pb-2">Students</th>
                  <th className="text-left font-medium text-slate-500 pb-2 pl-4">Avg Score</th>
                  <th className="text-center font-medium text-slate-500 pb-2">Pass Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {SECTION_PERFORMANCE.map((s) => (
                  <tr key={s.sectionId} className="hover:bg-slate-50">
                    <td className="py-2.5">
                      <div className="font-medium text-slate-700">Section {s.sectionName}</div>
                      <div className="text-xs text-slate-400">{s.program}</div>
                    </td>
                    <td className="py-2.5 text-center text-slate-600">{s.enrolled}</td>
                    <td className="py-2.5 pl-4">
                      <div className="flex items-center gap-2">
                        <ProgressBar
                          value={s.avgScore}
                          max={100}
                          color={s.avgScore >= 70 ? "green" : s.avgScore >= 55 ? "indigo" : "amber"}
                          size="sm"
                        />
                        <span className="text-xs shrink-0 text-slate-600">{s.avgScore}%</span>
                      </div>
                    </td>
                    <td className="py-2.5 text-center">
                      <span className={`text-xs font-medium ${s.passRate >= 80 ? "text-emerald-700" : "text-amber-700"}`}>
                        {s.passRate}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        {/* Evaluation Summary */}
        <SectionCard
          title="Evaluation Summary"
          subtitle="Grading status across assessments"
          action={
            <Link href="/hod/monitoring" className="text-xs text-indigo-600 hover:underline flex items-center gap-1">
              Details <ArrowRight size={11} />
            </Link>
          }
        >
          <div className="space-y-3 mb-4">
            {[
              { label: "Complete",    count: evalSummary.complete,   color: "bg-emerald-500" },
              { label: "In Progress", count: evalSummary.inProgress, color: "bg-indigo-500" },
              { label: "Not Started", count: evalSummary.notStarted, color: "bg-slate-400" },
              { label: "Overdue",     count: evalSummary.overdue,    color: "bg-red-500" },
            ].map((row) => (
              <div key={row.label} className="flex items-center gap-3">
                <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${row.color}`} />
                <span className="flex-1 text-sm text-slate-600">{row.label}</span>
                <span className="font-semibold text-slate-800">{row.count}</span>
              </div>
            ))}
          </div>
          <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden flex">
            {[
              { count: evalSummary.complete,   color: "bg-emerald-500" },
              { count: evalSummary.inProgress, color: "bg-indigo-500" },
              { count: evalSummary.notStarted, color: "bg-slate-300" },
              { count: evalSummary.overdue,    color: "bg-red-500" },
            ].map((seg, i) => (
              <div
                key={i}
                className={seg.color}
                style={{ flex: seg.count }}
              />
            ))}
          </div>
        </SectionCard>
      </div>

      {/* Faculty completion list */}
      <SectionCard
        title="Faculty Grading Progress"
        subtitle="Assessment completion by faculty"
        action={
          <Link href="/hod/faculty" className="text-xs text-indigo-600 hover:underline flex items-center gap-1">
            View All <ArrowRight size={11} />
          </Link>
        }
      >
        <div className="space-y-4">
          {HOD_FACULTY.map((f) => (
            <div key={f.id} className="flex items-center gap-4">
              <div className="w-36 shrink-0">
                <div className="text-sm font-medium text-slate-700 truncate">{f.name.split(" ")[0]} {f.name.split(" ").slice(-1)[0]}</div>
                <div className="text-xs text-slate-400">{f.subjectsAssigned} subject{f.subjectsAssigned !== 1 ? "s" : ""}</div>
              </div>
              <div className="flex-1">
                <ProgressBar
                  value={f.completionRate}
                  max={100}
                  color={f.completionRate >= 90 ? "green" : f.completionRate >= 70 ? "indigo" : f.completionRate >= 50 ? "amber" : "red"}
                  size="sm"
                  showLabel
                />
              </div>
              <div className="w-20 text-right">
                {f.status === "active"
                  ? <Badge variant="success" size="sm">Active</Badge>
                  : <Badge variant="warning" size="sm">On Leave</Badge>}
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Subjects */}
      <SectionCard
        title="Subject Assignments"
        subtitle="Quick overview of subject-faculty status"
        action={
          <Link href="/hod/subjects" className="text-xs text-indigo-600 hover:underline flex items-center gap-1">
            Manage <ArrowRight size={11} />
          </Link>
        }
      >
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {SUBJECT_ASSIGNMENTS.map((s) => (
            <div key={s.id} className={`rounded-xl border p-3 ${s.facultyId ? "border-slate-200 bg-white" : "border-red-200 bg-red-50"}`}>
              <div className="flex items-start justify-between gap-1 mb-1">
                <span className={`text-xs font-bold ${s.facultyId ? "text-indigo-700" : "text-red-700"}`}>{s.subjectCode}</span>
                <BookMarked size={12} className={s.facultyId ? "text-slate-400" : "text-red-400"} />
              </div>
              <div className="text-xs font-medium text-slate-700 truncate">{s.subjectName}</div>
              <div className="text-xs text-slate-400 mt-1">
                {s.facultyName ?? <span className="text-red-500 font-medium">Unassigned</span>}
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
