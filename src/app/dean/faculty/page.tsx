"use client";

import { useState } from "react";
import { Search, TrendingDown, AlertCircle, Clock } from "lucide-react";
import { SectionCard } from "@/components/ui/PageHeader";
import { Tabs } from "@/components/ui/Tabs";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { HorizontalBarChart } from "@/components/charts/BarChart";
import { MiniDonut } from "@/components/charts/DonutChart";
import { FACULTY_PERF, DEPT_PERF } from "@/lib/mock-dean";

const TABS = [
  { key: "overview",    label: "Overview" },
  { key: "completion",  label: "Completion Rate" },
  { key: "timeliness",  label: "Timeliness" },
];

const statusVariant = (s: string): "success"|"info"|"warning"|"danger" =>
  s === "excellent" ? "success" : s === "good" ? "info" : s === "average" ? "warning" : "danger";
const pbColor = (rate: number): "green"|"indigo"|"amber"|"red" =>
  rate >= 90 ? "green" : rate >= 75 ? "indigo" : rate >= 60 ? "amber" : "red";
const delayColor = (days: number) =>
  days <= 1 ? "text-emerald-600" : days <= 3 ? "text-amber-600" : "text-red-600";
const delayBg = (days: number) =>
  days <= 1 ? "bg-emerald-50" : days <= 3 ? "bg-amber-50" : "bg-red-50";
const miniDonutColor = (rate: number) =>
  rate >= 90 ? "#10b981" : rate >= 75 ? "#6366f1" : rate >= 60 ? "#f59e0b" : "#ef4444";

export default function DeanFacultyPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("all");

  const filtered = FACULTY_PERF.filter(
    (f) =>
      (deptFilter === "all" || f.dept === deptFilter) &&
      f.name.toLowerCase().includes(search.toLowerCase())
  );

  const avgCompletion = Math.round(FACULTY_PERF.reduce((s, f) => s + f.completionRate, 0) / FACULTY_PERF.length);
  const avgDelay = (FACULTY_PERF.reduce((s, f) => s + f.avgDelayDays, 0) / FACULTY_PERF.length).toFixed(1);
  const excellentCount = FACULTY_PERF.filter((f) => f.status === "excellent").length;
  const poorCount = FACULTY_PERF.filter((f) => f.status === "poor" || f.status === "average").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Faculty Performance</h1>
        <p className="text-sm text-slate-500 mt-0.5">Evaluation completion and timeliness — Academic Year 2024-25</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Faculty", value: FACULTY_PERF.length, sub: "across all depts" },
          { label: "Avg Completion Rate", value: `${avgCompletion}%`, sub: "assessments graded" },
          { label: "Avg Submission Delay", value: `${avgDelay} days`, sub: "after deadline" },
          { label: "Needs Attention", value: poorCount, sub: "average or poor performers" },
        ].map((k) => (
          <div key={k.label} className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-2xl font-bold text-slate-800">{k.value}</div>
            <div className="text-xs text-slate-500 mt-0.5">{k.label}</div>
            <div className="text-xs text-slate-400 mt-1">{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="w-full pl-8 pr-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300"
            placeholder="Search faculty..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none"
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
        >
          <option value="all">All Departments</option>
          {DEPT_PERF.map((d) => (
            <option key={d.id} value={d.shortName}>{d.shortName}</option>
          ))}
        </select>
      </div>

      <Tabs tabs={TABS} active={activeTab} onChange={setActiveTab} />

      {/* ─── Overview Tab ───────────────────────────────────── */}
      {activeTab === "overview" && (
        <SectionCard title="Faculty Overview" subtitle={`${filtered.length} faculty members`}>
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-slate-400">No faculty found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="text-left font-medium text-slate-500 pb-2 pr-4">Faculty</th>
                    <th className="text-center font-medium text-slate-500 pb-2 px-2">Dept</th>
                    <th className="text-center font-medium text-slate-500 pb-2 px-2">Students</th>
                    <th className="text-center font-medium text-slate-500 pb-2 px-2">Completion</th>
                    <th className="text-left font-medium text-slate-500 pb-2 px-2 w-32">Progress</th>
                    <th className="text-center font-medium text-slate-500 pb-2 px-2">Delay</th>
                    <th className="text-center font-medium text-slate-500 pb-2 pl-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filtered.map((f) => (
                    <tr key={f.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                            style={{ backgroundColor: miniDonutColor(f.completionRate) }}
                          >
                            {f.name.split(" ").slice(0,2).map((n) => n[0]).join("")}
                          </div>
                          <div>
                            <div className="font-medium text-slate-800">{f.name}</div>
                            <div className="text-xs text-slate-400">{f.designation}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-2 text-center">
                        <Badge variant="info" size="sm">{f.dept}</Badge>
                      </td>
                      <td className="py-3 px-2 text-center text-slate-600">{f.studentsHandled}</td>
                      <td className="py-3 px-2 text-center font-semibold text-slate-700">
                        {f.assessmentsGraded}/{f.assessmentsCreated}
                      </td>
                      <td className="py-3 px-2">
                        <ProgressBar
                          value={f.completionRate}
                          max={100}
                          color={pbColor(f.completionRate)}
                          size="sm"
                          showLabel
                        />
                      </td>
                      <td className="py-3 px-2 text-center">
                        <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-md ${delayBg(f.avgDelayDays)} ${delayColor(f.avgDelayDays)}`}>
                          {f.avgDelayDays === 0 ? "On time" : `+${f.avgDelayDays}d`}
                        </span>
                      </td>
                      <td className="py-3 pl-2 text-center">
                        <Badge variant={statusVariant(f.status)} size="sm">
                          {f.status.charAt(0).toUpperCase() + f.status.slice(1)}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </SectionCard>
      )}

      {/* ─── Completion Rate Tab ────────────────────────────── */}
      {activeTab === "completion" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <SectionCard title="Completion Rate by Faculty" subtitle="Sorted highest to lowest">
              <HorizontalBarChart
                data={[...filtered]
                  .sort((a, b) => b.completionRate - a.completionRate)
                  .map((f) => ({
                    label: f.name.split(" ").slice(-1)[0],
                    value: f.completionRate,
                    sublabel: f.name,
                  }))}
                max={100}
                unit="%"
                barHeight={28}
                labelWidth={80}
              />
            </SectionCard>

            <SectionCard title="Completion Cards" subtitle="Visual progress per faculty">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {filtered.map((f) => (
                  <div
                    key={f.id}
                    className="border border-slate-100 rounded-xl p-3 flex flex-col items-center gap-2 hover:border-indigo-200 transition-colors"
                  >
                    <MiniDonut
                      value={f.completionRate}
                      max={100}
                      color={miniDonutColor(f.completionRate)}
                      size={52}
                      strokeWidth={7}
                      label={`${f.completionRate}%`}
                    />
                    <div className="text-xs font-medium text-slate-700 text-center leading-tight">
                      {f.name.split(" ").slice(0, 2).join(" ")}
                    </div>
                    <Badge variant={statusVariant(f.status)} size="sm">
                      {f.dept}
                    </Badge>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>

          {filtered.filter((f) => f.completionRate < 80).length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle size={15} className="text-amber-600" />
                <span className="text-sm font-semibold text-amber-800">Below 80% Completion</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {filtered
                  .filter((f) => f.completionRate < 80)
                  .map((f) => (
                    <span
                      key={f.id}
                      className="text-xs bg-white border border-amber-200 text-amber-800 rounded-md px-2 py-1"
                    >
                      {f.name} — {f.completionRate}%
                    </span>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── Timeliness Tab ─────────────────────────────────── */}
      {activeTab === "timeliness" && (
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "On Time (≤1 day)", count: filtered.filter((f) => f.avgDelayDays <= 1).length, color: "text-emerald-600", bg: "bg-emerald-50 border-emerald-200" },
              { label: "Minor Delay (2–5 days)", count: filtered.filter((f) => f.avgDelayDays > 1 && f.avgDelayDays <= 5).length, color: "text-amber-600", bg: "bg-amber-50 border-amber-200" },
              { label: "Significant Delay (>5 days)", count: filtered.filter((f) => f.avgDelayDays > 5).length, color: "text-red-600", bg: "bg-red-50 border-red-200" },
            ].map((item) => (
              <div key={item.label} className={`rounded-xl border p-4 text-center ${item.bg}`}>
                <div className={`text-2xl font-bold ${item.color}`}>{item.count}</div>
                <div className="text-xs text-slate-600 mt-0.5 leading-tight">{item.label}</div>
              </div>
            ))}
          </div>

          <SectionCard title="Average Submission Delay" subtitle="Days after deadline (lower is better)">
            <HorizontalBarChart
              data={[...filtered]
                .sort((a, b) => a.avgDelayDays - b.avgDelayDays)
                .map((f) => ({
                  label: f.name.split(" ").slice(-1)[0],
                  value: Math.round(f.avgDelayDays * 10) / 10,
                  color: f.avgDelayDays <= 1 ? "bg-emerald-500" : f.avgDelayDays <= 3 ? "bg-amber-500" : "bg-red-500",
                }))}
              max={Math.max(...FACULTY_PERF.map((f) => f.avgDelayDays), 7)}
              unit=" days"
              barHeight={26}
              labelWidth={80}
            />
          </SectionCard>

          <SectionCard title="Timeliness Detail" subtitle="Per-faculty submission timeliness">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="text-left font-medium text-slate-500 pb-2 pr-4">Faculty</th>
                    <th className="text-center font-medium text-slate-500 pb-2 px-2">Dept</th>
                    <th className="text-center font-medium text-slate-500 pb-2 px-2">Assessments</th>
                    <th className="text-center font-medium text-slate-500 pb-2 px-2">Avg Delay</th>
                    <th className="text-center font-medium text-slate-500 pb-2 pl-2">Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {[...filtered].sort((a, b) => a.avgDelayDays - b.avgDelayDays).map((f) => (
                    <tr key={f.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 pr-4">
                        <div className="font-medium text-slate-800">{f.name}</div>
                        <div className="text-xs text-slate-400">{f.designation}</div>
                      </td>
                      <td className="py-3 px-2 text-center">
                        <Badge variant="info" size="sm">{f.dept}</Badge>
                      </td>
                      <td className="py-3 px-2 text-center text-slate-600">
                        {f.assessmentsGraded}/{f.assessmentsCreated}
                      </td>
                      <td className="py-3 px-2 text-center">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${delayBg(f.avgDelayDays)} ${delayColor(f.avgDelayDays)}`}>
                          {f.avgDelayDays <= 0.5 ? "On time" : `+${f.avgDelayDays} days`}
                        </span>
                      </td>
                      <td className="py-3 pl-2 text-center">
                        <div className="flex items-center justify-center gap-1">
                          {f.avgDelayDays <= 1 ? (
                            <>
                              <span className="text-emerald-500 text-base">&#9733;&#9733;&#9733;</span>
                              <span className="text-xs text-emerald-600 font-medium">On Time</span>
                            </>
                          ) : f.avgDelayDays <= 3 ? (
                            <>
                              <span className="text-amber-500 text-base">&#9733;&#9733;</span>
                              <span className="text-xs text-amber-600 font-medium">Minor Delay</span>
                            </>
                          ) : (
                            <>
                              <span className="text-red-400 text-base">&#9733;</span>
                              <span className="text-xs text-red-600 font-medium">Delayed</span>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </div>
      )}
    </div>
  );
}
