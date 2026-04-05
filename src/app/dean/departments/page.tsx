"use client";

import { useState } from "react";
import { SectionCard } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { HorizontalBarChart } from "@/components/charts/BarChart";
import { AreaChart, MultiLineChart } from "@/components/charts/AreaChart";
import { DEPT_PERF, WEEKLY_TRENDS } from "@/lib/mock-dean";

const METRICS = [
  { key: "avgScore",       label: "Avg Score",       unit: "%",  max: 100 },
  { key: "passRate",       label: "Pass Rate",        unit: "%",  max: 100 },
  { key: "submissionRate", label: "Submission Rate",  unit: "%",  max: 100 },
  { key: "studentCount",   label: "Students",         unit: "",   max: 400 },
  { key: "facultyCount",   label: "Faculty",          unit: "",   max: 30  },
];

type MetricKey = "avgScore" | "passRate" | "submissionRate" | "studentCount" | "facultyCount" | "weakStudentCount";

const weekLabels = WEEKLY_TRENDS.map((w) => w.week);

const weekSeries = [
  { key: "cse", label: "CSE", color: "#6366f1", data: WEEKLY_TRENDS.map((w) => w.cse) },
  { key: "ece", label: "ECE", color: "#10b981", data: WEEKLY_TRENDS.map((w) => w.ece) },
  { key: "me",  label: "ME",  color: "#f59e0b", data: WEEKLY_TRENDS.map((w) => w.me)  },
  { key: "ce",  label: "CE",  color: "#ef4444", data: WEEKLY_TRENDS.map((w) => w.ce)  },
  { key: "it",  label: "IT",  color: "#8b5cf6", data: WEEKLY_TRENDS.map((w) => w.it)  },
];

export default function DeanDepartmentsPage() {
  const [selectedMetric, setSelectedMetric] = useState<MetricKey>("avgScore");

  const metricInfo = METRICS.find((m) => m.key === selectedMetric) ?? METRICS[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Department Comparison</h1>
        <p className="text-sm text-slate-500 mt-0.5">Side-by-side performance analysis — Academic Year 2024-25</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {DEPT_PERF.map((d) => (
          <div
            key={d.id}
            className="bg-white border border-slate-200 rounded-xl p-4 hover:border-indigo-300 transition-colors"
          >
            <div
              className="text-lg font-bold"
              style={{ color: d.color }}
            >
              {d.shortName}
            </div>
            <div className="text-xs text-slate-500 mt-0.5 truncate">{d.name}</div>
            <div className="mt-3 space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Avg Score</span>
                <span className="font-semibold text-slate-700">{d.avgScore}%</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Pass Rate</span>
                <span className="font-semibold text-slate-700">{d.passRate}%</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Students</span>
                <span className="font-semibold text-slate-700">{d.studentCount}</span>
              </div>
            </div>
            <div className="mt-3">
              <Badge
                variant={d.passRate >= 90 ? "success" : d.passRate >= 80 ? "warning" : "danger"}
                size="sm"
              >
                {d.passRate >= 90 ? "Excellent" : d.passRate >= 80 ? "Good" : "Needs Improvement"}
              </Badge>
            </div>
          </div>
        ))}
      </div>

      {/* Metric Comparison Bar Chart */}
      <SectionCard
        title="Visual Metric Comparison"
        subtitle="Select a metric to compare across departments"
        action={
          <select
            className="text-xs border border-slate-200 rounded-lg px-2.5 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300"
            value={selectedMetric}
            onChange={(e) => setSelectedMetric(e.target.value as MetricKey)}
          >
            {METRICS.map((m) => (
              <option key={m.key} value={m.key}>{m.label}</option>
            ))}
          </select>
        }
      >
        <HorizontalBarChart
          data={DEPT_PERF.map((d) => ({
            label: d.shortName,
            value: d[selectedMetric] as number,
            color: undefined,
          }))}
          max={metricInfo.max}
          unit={metricInfo.unit}
          barHeight={32}
          labelWidth={48}
        />
        <div className="mt-4 flex gap-3 flex-wrap">
          {DEPT_PERF.map((d) => (
            <div key={d.id} className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
              <span className="text-xs text-slate-500">{d.shortName}: <strong className="text-slate-700">{d[selectedMetric]}{metricInfo.unit}</strong></span>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Full Comparison Table */}
      <SectionCard title="Full Comparison Matrix" subtitle="All metrics side by side">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left font-medium text-slate-500 pb-2 pr-4">Department</th>
                <th className="text-center font-medium text-slate-500 pb-2 px-3">Students</th>
                <th className="text-center font-medium text-slate-500 pb-2 px-3">Faculty</th>
                <th className="text-center font-medium text-slate-500 pb-2 px-3">Avg Score</th>
                <th className="text-center font-medium text-slate-500 pb-2 px-3">Pass Rate</th>
                <th className="text-center font-medium text-slate-500 pb-2 px-3">Submission</th>
                <th className="text-center font-medium text-slate-500 pb-2 px-3">At Risk</th>
                <th className="text-center font-medium text-slate-500 pb-2 pl-2">Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {DEPT_PERF.map((d) => {
                const score = d.avgScore >= 73 ? "success" : d.avgScore >= 68 ? "warning" : "danger";
                const pass  = d.passRate >= 90 ? "success" : d.passRate >= 84 ? "warning" : "danger";
                const sub   = d.submissionRate >= 93 ? "success" : d.submissionRate >= 87 ? "warning" : "danger";
                const overall = (d.avgScore + d.passRate + d.submissionRate) / 3;
                return (
                  <tr key={d.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                        <div>
                          <div className="font-semibold text-slate-800">{d.shortName}</div>
                          <div className="text-xs text-slate-400 truncate max-w-[130px]">{d.name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-center text-slate-700">{d.studentCount}</td>
                    <td className="py-3 px-3 text-center text-slate-700">{d.facultyCount}</td>
                    <td className="py-3 px-3 text-center">
                      <Badge variant={score as "success"|"warning"|"danger"} size="sm">{d.avgScore}%</Badge>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <Badge variant={pass as "success"|"warning"|"danger"} size="sm">{d.passRate}%</Badge>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <Badge variant={sub as "success"|"warning"|"danger"} size="sm">{d.submissionRate}%</Badge>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className={`text-xs font-semibold ${d.weakStudentCount > 20 ? "text-red-600" : d.weakStudentCount > 12 ? "text-amber-600" : "text-slate-600"}`}>
                        {d.weakStudentCount}
                      </span>
                    </td>
                    <td className="py-3 pl-2 text-center">
                      <div className="flex items-center justify-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <div
                            key={i}
                            className="w-1.5 h-4 rounded-sm"
                            style={{
                              backgroundColor: i < Math.round(overall / 20) ? d.color : "#e2e8f0",
                            }}
                          />
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Submission Trend Per Department */}
      <SectionCard title="Weekly Submission Trends" subtitle="All departments — current term progression">
        <MultiLineChart
          series={weekSeries}
          labels={weekLabels}
          height={130}
          unit="%"
          showLegend
        />
      </SectionCard>
    </div>
  );
}
