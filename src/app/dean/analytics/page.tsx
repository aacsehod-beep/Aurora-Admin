"use client";

import { useState } from "react";
import { Search, TrendingDown, AlertTriangle, BookOpen } from "lucide-react";
import { SectionCard } from "@/components/ui/PageHeader";
import { Tabs } from "@/components/ui/Tabs";
import { Badge } from "@/components/ui/Badge";
import { HorizontalBarChart } from "@/components/charts/BarChart";
import { DonutChart } from "@/components/charts/DonutChart";
import {
  DEPT_PERF, GRADE_DIST, GRADE_COLORS, SUBJECT_PERF, WEAK_STUDENTS,
} from "@/lib/mock-dean";

const TABS = [
  { key: "grade-dist",    label: "Grade Distribution" },
  { key: "subject-perf", label: "Subject Performance" },
  { key: "weak-students", label: "At-Risk Students", badge: WEAK_STUDENTS.length },
];

const gradeKeys = ["O", "A+", "A", "B+", "B", "C", "P", "F"] as const;
type GradeKey = typeof gradeKeys[number];

// Build per-dept totals
function getTotal(row: (typeof GRADE_DIST)[0]) {
  return gradeKeys.reduce((s, g) => s + row[g], 0);
}

export default function DeanAnalyticsPage() {
  const [activeTab, setActiveTab] = useState("grade-dist");
  const [deptFilter, setDeptFilter] = useState("all");
  const [subjectSearch, setSubjectSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("all");
  const [studentSearch, setStudentSearch] = useState("");

  // Subject filter
  const filteredSubjects = SUBJECT_PERF.filter(
    (s) =>
      (deptFilter === "all" || s.dept === deptFilter) &&
      (s.name.toLowerCase().includes(subjectSearch.toLowerCase()) ||
        s.code.toLowerCase().includes(subjectSearch.toLowerCase()))
  ).sort((a, b) => b.avgScore - a.avgScore);

  // Student filter
  const filteredStudents = WEAK_STUDENTS.filter(
    (s) =>
      (deptFilter === "all" || s.dept === deptFilter) &&
      (riskFilter === "all" || s.riskLevel === riskFilter) &&
      (s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
        s.rollNo.toLowerCase().includes(studentSearch.toLowerCase()))
  );

  const riskColor = (level: string) =>
    level === "critical" ? "danger" : level === "high" ? "warning" : "info";
  const riskLabel = (level: string) =>
    level === "critical" ? "Critical" : level === "high" ? "High Risk" : "Moderate";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Academic Analytics</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Deep-dive analysis · Academic Year 2024-25 · Term 1
          </p>
        </div>
        <select
          className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300"
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
        >
          <option value="all">All Departments</option>
          {DEPT_PERF.map((d) => (
            <option key={d.id} value={d.shortName}>
              {d.shortName} — {d.name}
            </option>
          ))}
        </select>
      </div>

      <Tabs tabs={TABS} active={activeTab} onChange={setActiveTab} />

      {/* ─── Grade Distribution ─────────────────────────────── */}
      {activeTab === "grade-dist" && (
        <div className="space-y-6">
          {/* Per-dept donuts */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {GRADE_DIST.filter(
              (row) => deptFilter === "all" || row.deptName === deptFilter
            ).map((row) => {
              const total = getTotal(row);
              const segments = gradeKeys.map((g) => ({
                label: g,
                value: row[g],
                color: GRADE_COLORS[g],
              }));
              const distinction = Math.round(
                ((row["O"] + row["A+"] + row["A"]) / total) * 100
              );
              return (
                <SectionCard
                  key={row.deptId}
                  title={row.deptName}
                  subtitle={`${total} grades recorded`}
                >
                  <DonutChart
                    segments={segments}
                    size={140}
                    strokeWidth={20}
                    centerLabel={`${distinction}%`}
                    centerSublabel="distinction"
                    legendCols={2}
                  />
                </SectionCard>
              );
            })}
          </div>

          {/* Summary comparison table */}
          <SectionCard title="Grade Breakdown by Department" subtitle="Count per grade category">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="text-left font-medium text-slate-500 pb-2 pr-4">Dept</th>
                    {gradeKeys.map((g) => (
                      <th key={g} className="text-center font-medium pb-2 px-2" style={{ color: GRADE_COLORS[g] }}>
                        {g}
                      </th>
                    ))}
                    <th className="text-center font-medium text-slate-500 pb-2 pl-2">Total</th>
                    <th className="text-center font-medium text-slate-500 pb-2 pl-2">Distinction%</th>
                    <th className="text-center font-medium text-slate-500 pb-2 pl-2">Fail%</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {GRADE_DIST.filter(
                    (row) => deptFilter === "all" || row.deptName === deptFilter
                  ).map((row) => {
                    const total = getTotal(row);
                    const distPct = Math.round(((row["O"] + row["A+"] + row["A"]) / total) * 100);
                    const failPct = Math.round((row["F"] / total) * 100);
                    return (
                      <tr key={row.deptId} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 pr-4 font-medium text-slate-800">{row.deptName}</td>
                        {gradeKeys.map((g) => (
                          <td key={g} className="py-3 px-2 text-center text-slate-600">
                            {row[g]}
                          </td>
                        ))}
                        <td className="py-3 pl-2 text-center font-semibold text-slate-700">{total}</td>
                        <td className="py-3 pl-2 text-center">
                          <Badge variant={distPct >= 40 ? "success" : distPct >= 25 ? "info" : "warning"} size="sm">
                            {distPct}%
                          </Badge>
                        </td>
                        <td className="py-3 pl-2 text-center">
                          <Badge variant={failPct <= 1 ? "neutral" : failPct <= 3 ? "warning" : "danger"} size="sm">
                            {failPct}%
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </div>
      )}

      {/* ─── Subject Performance ────────────────────────────── */}
      {activeTab === "subject-perf" && (
        <div className="space-y-6">
          <div className="flex gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                className="w-full pl-8 pr-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300"
                placeholder="Search subjects..."
                value={subjectSearch}
                onChange={(e) => setSubjectSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <SectionCard title="Avg Score Ranking" subtitle="Sorted by average score">
              <HorizontalBarChart
                data={filteredSubjects.map((s) => ({
                  label: `${s.code}`,
                  value: s.avgScore,
                  sublabel: s.name,
                }))}
                max={100}
                unit="%"
                barHeight={26}
                labelWidth={64}
              />
            </SectionCard>

            <SectionCard title="Pass Rate Ranking" subtitle="Sorted by pass rate">
              <HorizontalBarChart
                data={[...filteredSubjects]
                  .sort((a, b) => b.passRate - a.passRate)
                  .map((s) => ({
                    label: s.code,
                    value: s.passRate,
                  }))}
                max={100}
                unit="%"
                barHeight={26}
                labelWidth={64}
              />
            </SectionCard>
          </div>

          <SectionCard title="Subject Performance Detail" subtitle={`${filteredSubjects.length} subjects`}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="text-left font-medium text-slate-500 pb-2 pr-4">Subject</th>
                    <th className="text-center font-medium text-slate-500 pb-2 px-2">Dept</th>
                    <th className="text-center font-medium text-slate-500 pb-2 px-2">Enrolled</th>
                    <th className="text-center font-medium text-slate-500 pb-2 px-2">Avg Score</th>
                    <th className="text-center font-medium text-slate-500 pb-2 px-2">Pass Rate</th>
                    <th className="text-center font-medium text-slate-500 pb-2 pl-2">Submission</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredSubjects.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 pr-4">
                        <div className="font-medium text-slate-800">{s.name}</div>
                        <div className="text-xs text-slate-400">{s.code}</div>
                      </td>
                      <td className="py-3 px-2 text-center">
                        <Badge variant="info" size="sm">{s.dept}</Badge>
                      </td>
                      <td className="py-3 px-2 text-center text-slate-600">{s.enrolledCount}</td>
                      <td className="py-3 px-2 text-center">
                        <Badge
                          variant={s.avgScore >= 80 ? "success" : s.avgScore >= 70 ? "info" : s.avgScore >= 60 ? "warning" : "danger"}
                          size="sm"
                        >
                          {s.avgScore}%
                        </Badge>
                      </td>
                      <td className="py-3 px-2 text-center">
                        <Badge
                          variant={s.passRate >= 90 ? "success" : s.passRate >= 80 ? "warning" : "danger"}
                          size="sm"
                        >
                          {s.passRate}%
                        </Badge>
                      </td>
                      <td className="py-3 pl-2 text-center">
                        <Badge
                          variant={s.submissionRate >= 95 ? "success" : s.submissionRate >= 85 ? "warning" : "danger"}
                          size="sm"
                        >
                          {s.submissionRate}%
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>

          {/* Weakest subjects alert */}
          {filteredSubjects.filter((s) => s.avgScore < 70).length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingDown size={16} className="text-red-600" />
                <span className="text-sm font-semibold text-red-700">Subjects Needing Attention</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {filteredSubjects
                  .filter((s) => s.avgScore < 70)
                  .map((s) => (
                    <span key={s.id} className="text-xs bg-white border border-red-200 text-red-700 rounded-md px-2 py-1">
                      {s.code} — {s.name} ({s.avgScore}%)
                    </span>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── At-Risk Students ───────────────────────────────── */}
      {activeTab === "weak-students" && (
        <div className="space-y-5">
          {/* Stats row */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "Critical", count: WEAK_STUDENTS.filter((s) => s.riskLevel === "critical").length, color: "text-red-600", bg: "bg-red-50 border-red-200" },
              { label: "High Risk", count: WEAK_STUDENTS.filter((s) => s.riskLevel === "high").length, color: "text-amber-600", bg: "bg-amber-50 border-amber-200" },
              { label: "Moderate", count: WEAK_STUDENTS.filter((s) => s.riskLevel === "moderate").length, color: "text-blue-600", bg: "bg-blue-50 border-blue-200" },
            ].map((item) => (
              <div key={item.label} className={`rounded-xl border p-4 text-center ${item.bg}`}>
                <div className={`text-2xl font-bold ${item.color}`}>{item.count}</div>
                <div className="text-xs text-slate-600 mt-0.5">{item.label}</div>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-48">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                className="w-full pl-8 pr-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300"
                placeholder="Search students..."
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
              />
            </div>
            <select
              className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none"
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
            >
              <option value="all">All Risk Levels</option>
              <option value="critical">Critical</option>
              <option value="high">High Risk</option>
              <option value="moderate">Moderate</option>
            </select>
          </div>

          <SectionCard
            title="At-Risk Student List"
            subtitle={`${filteredStudents.length} students found`}
          >
            {filteredStudents.length === 0 ? (
              <div className="py-10 text-center text-slate-400">No students match the current filters.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="text-left font-medium text-slate-500 pb-2 pr-4">Student</th>
                      <th className="text-center font-medium text-slate-500 pb-2 px-2">Dept</th>
                      <th className="text-center font-medium text-slate-500 pb-2 px-2">Year</th>
                      <th className="text-center font-medium text-slate-500 pb-2 px-2">Avg Score</th>
                      <th className="text-center font-medium text-slate-500 pb-2 px-2">Failed Subjects</th>
                      <th className="text-center font-medium text-slate-500 pb-2 pl-2">Risk Level</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredStudents.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 pr-4">
                          <div className="font-medium text-slate-800">{s.name}</div>
                          <div className="text-xs text-slate-400">{s.rollNo}</div>
                        </td>
                        <td className="py-3 px-2 text-center">
                          <Badge variant="info" size="sm">{s.dept}</Badge>
                        </td>
                        <td className="py-3 px-2 text-center text-slate-600">{s.year}</td>
                        <td className="py-3 px-2 text-center">
                          <span
                            className={`font-bold ${
                              s.avgScore < 40 ? "text-red-600" : s.avgScore < 45 ? "text-amber-600" : "text-slate-700"
                            }`}
                          >
                            {s.avgScore}%
                          </span>
                        </td>
                        <td className="py-3 px-2 text-center">
                          {s.failedSubjects > 0 ? (
                            <Badge variant="danger" size="sm">{s.failedSubjects}</Badge>
                          ) : (
                            <span className="text-slate-400 text-xs">—</span>
                          )}
                        </td>
                        <td className="py-3 pl-2 text-center">
                          <Badge variant={riskColor(s.riskLevel) as "danger" | "warning" | "info"} size="sm">
                            {riskLabel(s.riskLevel)}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </SectionCard>
        </div>
      )}
    </div>
  );
}
