"use client";

import { useState } from "react";
import {
  AlertTriangle, CheckCircle2, Clock,
} from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import { SectionCard } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { HorizontalBarChart } from "@/components/charts/BarChart";
import { DonutChart } from "@/components/charts/DonutChart";
import { AreaChart } from "@/components/charts/AreaChart";
import {
  DEPT_PERF, GRADE_DIST, GRADE_COLORS, FACULTY_PERF,
  WEEKLY_TRENDS, WEAK_STUDENTS,
} from "@/lib/mock-dean";

const totalStudents = DEPT_PERF.reduce((s, d) => s + d.studentCount, 0);
const totalFaculty  = DEPT_PERF.reduce((s, d) => s + d.facultyCount, 0);
const avgScore = Math.round(DEPT_PERF.reduce((s, d) => s + d.avgScore, 0) / DEPT_PERF.length);
const avgPassRate = Math.round(DEPT_PERF.reduce((s, d) => s + d.passRate, 0) / DEPT_PERF.length);

const gradeKeys = ["O", "A+", "A", "B+", "B", "C", "P", "F"] as const;
type GradeKey = typeof gradeKeys[number];

const totalGradeAll = GRADE_DIST.reduce(
  (acc, row) => {
    gradeKeys.forEach((g) => { acc[g] = (acc[g] ?? 0) + row[g]; });
    return acc;
  },
  {} as Record<GradeKey, number>
);

const gradeTotal = gradeKeys.reduce((s, g) => s + (totalGradeAll[g] ?? 0), 0);
const gradeSegments = gradeKeys.map((g) => ({ label: g, value: totalGradeAll[g] ?? 0, color: GRADE_COLORS[g] }));

const distinctionPct = Math.round(
  ((totalGradeAll["O"] + totalGradeAll["A+"] + totalGradeAll["A"]) / gradeTotal) * 100
);
const failPct = Math.round((totalGradeAll["F"] / gradeTotal) * 100);

const weekLabels = WEEKLY_TRENDS.map((w) => w.week);
const overallWeekly = WEEKLY_TRENDS.map((w) =>
  Math.round((w.cse + w.ece + w.me + w.ce + w.it) / 5)
);

const poorFaculty = FACULTY_PERF.filter((f) => f.status === "poor" || f.status === "average").length;
const pendingEvals = FACULTY_PERF.reduce((s, f) => s + (f.assessmentsCreated - f.assessmentsGraded), 0);

export default function DeanDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">University Overview</h1>
          <p className="text-sm text-slate-500 mt-0.5">Academic Year 2024-25 &middot; Term 1 &middot; Real-time monitoring</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-1.5">
          <CheckCircle2 size={13} />
          <span className="font-medium">System Online</span>
        </div>
      </div>

      {(WEAK_STUDENTS.length > 0 || pendingEvals > 0) && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-2">
          <AlertTriangle size={16} className="text-amber-600 shrink-0" />
          <span className="text-sm font-semibold text-amber-800">Attention Required:</span>
          {WEAK_STUDENTS.length > 0 && (
            <span className="text-sm text-amber-700">
              <strong>{WEAK_STUDENTS.length}</strong> students at academic risk
              ({WEAK_STUDENTS.filter((s) => s.riskLevel === "critical").length} critical)
            </span>
          )}
          {pendingEvals > 0 && (
            <span className="text-sm text-amber-700">
              <strong>{pendingEvals}</strong> assessments pending faculty evaluation
            </span>
          )}
          {poorFaculty > 0 && (
            <span className="text-sm text-amber-700">
              <strong>{poorFaculty}</strong> faculty members need performance review
            </span>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Students" value={totalStudents.toLocaleString()} icon="Users" change="+48" trend="up" />
        <StatCard label="Total Faculty" value={totalFaculty} icon="GraduationCap" change="+3" trend="up" />
        <StatCard label="Avg School Score" value={`${avgScore}%`} icon="TrendingUp" change="+2.4%" trend="up" />
        <StatCard label="School Pass Rate" value={`${avgPassRate}%`} icon="CheckCircle2" change="+1.8%" trend="up" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <SectionCard title="Department Performance" subtitle="Current term summary">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left font-medium text-slate-500 pb-2 pr-4">Department</th>
                  <th className="text-center font-medium text-slate-500 pb-2 px-2">Students</th>
                  <th className="text-left font-medium text-slate-500 pb-2 px-2 w-36">Avg Score</th>
                  <th className="text-center font-medium text-slate-500 pb-2 pl-2">Pass %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {DEPT_PERF.map((dept) => (
                  <tr key={dept.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: dept.color }} />
                        <div>
                          <div className="font-medium text-slate-800">{dept.shortName}</div>
                          <div className="text-xs text-slate-400 truncate max-w-[130px]">{dept.name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-center text-slate-600">{dept.studentCount}</td>
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${dept.avgScore}%`, backgroundColor: dept.color }} />
                        </div>
                        <span className="text-xs font-semibold text-slate-700 w-8 text-right">{dept.avgScore}%</span>
                      </div>
                    </td>
                    <td className="py-3 pl-2 text-center">
                      <Badge variant={dept.passRate >= 90 ? "success" : dept.passRate >= 80 ? "warning" : "danger"} size="sm">
                        {dept.passRate}%
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <SectionCard title="Overall Grade Distribution" subtitle="All departments combined">
          <DonutChart
            segments={gradeSegments}
            size={180}
            strokeWidth={26}
            centerLabel={`${gradeTotal}`}
            centerSublabel="grades"
            legendCols={2}
          />
          <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-3">
            <div className="bg-emerald-50 rounded-lg p-3 text-center">
              <div className="text-xl font-bold text-emerald-700">{distinctionPct}%</div>
              <div className="text-xs text-emerald-600 mt-0.5">Distinction (O / A+ / A)</div>
            </div>
            <div className="bg-red-50 rounded-lg p-3 text-center">
              <div className="text-xl font-bold text-red-600">{failPct}%</div>
              <div className="text-xs text-red-500 mt-0.5">Fail rate</div>
            </div>
          </div>
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <SectionCard title="Submission Rate Trend" subtitle="Weekly average across all departments">
          <AreaChart data={overallWeekly} labels={weekLabels} color="#6366f1" height={110} unit="%" showGrid yMin={40} />
          <div className="mt-4 grid grid-cols-3 gap-3">
            {[
              { label: "Start (Wk 1)", value: `${overallWeekly[0]}%` },
              { label: "Mid (Wk 5)",   value: `${overallWeekly[4]}%` },
              { label: "Now (Wk 10)",  value: `${overallWeekly[9]}%` },
            ].map((item) => (
              <div key={item.label} className="bg-slate-50 rounded-lg p-2.5 text-center">
                <div className="text-base font-bold text-slate-800">{item.value}</div>
                <div className="text-xs text-slate-400">{item.label}</div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Assessment Submission by Department" subtitle="Current term completion rate">
          <HorizontalBarChart
            data={DEPT_PERF.map((d) => ({ label: d.shortName, value: d.submissionRate }))}
            max={100} unit="%" barHeight={28} showValues labelWidth={48}
          />
          <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
            <span>School avg: <strong className="text-slate-700">{Math.round(DEPT_PERF.reduce((s,d)=>s+d.submissionRate,0)/DEPT_PERF.length)}%</strong></span>
            <span className="flex items-center gap-1"><Clock size={12} /> Live data</span>
          </div>
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <SectionCard
          title="Students at Academic Risk"
          subtitle={`${WEAK_STUDENTS.length} students below 50% average`}
          action={<a href="/dean/analytics" className="text-xs text-indigo-600 hover:underline font-medium">View all</a>}
        >
          <div className="divide-y divide-slate-50">
            {WEAK_STUDENTS.filter((s) => s.riskLevel === "critical").slice(0, 3).map((s) => (
              <div key={s.id} className="flex items-center justify-between py-2.5">
                <div>
                  <div className="text-sm font-medium text-slate-800">{s.name}</div>
                  <div className="text-xs text-slate-400">{s.rollNo} &middot; {s.dept} &middot; Year {s.year}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-red-600">{s.avgScore}%</span>
                  <Badge variant="danger" size="sm">Critical</Badge>
                </div>
              </div>
            ))}
            {WEAK_STUDENTS.filter((s) => s.riskLevel === "high").slice(0, 2).map((s) => (
              <div key={s.id} className="flex items-center justify-between py-2.5">
                <div>
                  <div className="text-sm font-medium text-slate-800">{s.name}</div>
                  <div className="text-xs text-slate-400">{s.rollNo} &middot; {s.dept} &middot; Year {s.year}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-amber-600">{s.avgScore}%</span>
                  <Badge variant="warning" size="sm">High Risk</Badge>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Faculty Evaluation Status"
          subtitle="Top 5 faculty by completion rate"
          action={<a href="/dean/faculty" className="text-xs text-indigo-600 hover:underline font-medium">View all</a>}
        >
          <div className="space-y-3">
            {FACULTY_PERF.slice(0, 5).map((f) => {
              const color = f.status === "excellent" ? "#10b981" : f.status === "good" ? "#6366f1" : f.status === "average" ? "#f59e0b" : "#ef4444";
              const pbColor: "green"|"indigo"|"amber"|"red" = f.status === "excellent" ? "green" : f.status === "good" ? "indigo" : f.status === "average" ? "amber" : "red";
              return (
                <div key={f.id} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0" style={{ backgroundColor: color }}>
                    {f.name.split(" ").slice(0,2).map((n) => n[0]).join("")}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between mb-1">
                      <span className="text-xs font-medium text-slate-700 truncate">{f.name}</span>
                      <span className="text-xs font-bold text-slate-700 ml-2 shrink-0">{f.completionRate}%</span>
                    </div>
                    <ProgressBar value={f.completionRate} max={100} color={pbColor} size="sm" />
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
