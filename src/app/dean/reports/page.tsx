"use client";

import { useState } from "react";
import {
  FileBarChart2, GraduationCap, Users, BookOpen,
  Download, FileText, RefreshCw, AlertTriangle,
  CheckCircle2, Clock,
} from "lucide-react";
import { SectionCard } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { DEPT_PERF } from "@/lib/mock-dean";

interface ReportCard {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  formats: ("PDF" | "Excel" | "CSV")[];
  lastGenerated: string;
  category: "academic" | "faculty" | "student" | "administrative";
  status: "available" | "generating" | "scheduled";
}

const REPORTS: ReportCard[] = [
  {
    id: "r1",
    title: "Term Performance Report",
    description: "Comprehensive overview of student performance across all departments for the current term.",
    icon: FileBarChart2,
    formats: ["PDF", "Excel"],
    lastGenerated: "3 hours ago",
    category: "academic",
    status: "available",
  },
  {
    id: "r2",
    title: "Grade Distribution Report",
    description: "Detailed breakdown of grade distribution (O, A+, A, B+, B, C, P, F) per department and subject.",
    icon: FileBarChart2,
    formats: ["PDF", "Excel", "CSV"],
    lastGenerated: "1 day ago",
    category: "academic",
    status: "available",
  },
  {
    id: "r3",
    title: "Faculty Evaluation Report",
    description: "Assessment completion rates, submission timeliness, and performance ratings for all faculty.",
    icon: Users,
    formats: ["PDF", "Excel"],
    lastGenerated: "2 days ago",
    category: "faculty",
    status: "available",
  },
  {
    id: "r4",
    title: "Weak Student Alert Report",
    description: "List of students scoring below 50% with risk classification and failed subject summary.",
    icon: AlertTriangle,
    formats: ["PDF", "Excel"],
    lastGenerated: "1 hour ago",
    category: "student",
    status: "available",
  },
  {
    id: "r5",
    title: "Assessment Submission Summary",
    description: "Submission rates per department, weekly trends, and pending evaluations overview.",
    icon: CheckCircle2,
    formats: ["PDF", "CSV"],
    lastGenerated: "5 hours ago",
    category: "academic",
    status: "available",
  },
  {
    id: "r6",
    title: "Department Comparison Report",
    description: "Side-by-side comparison of all departments across key academic and operational metrics.",
    icon: BookOpen,
    formats: ["PDF", "Excel"],
    lastGenerated: "6 hours ago",
    category: "academic",
    status: "available",
  },
  {
    id: "r7",
    title: "Scholarship Eligibility Report",
    description: "Students with distinction-level grades eligible for merit scholarships this term.",
    icon: GraduationCap,
    formats: ["PDF", "Excel"],
    lastGenerated: "3 days ago",
    category: "student",
    status: "scheduled",
  },
  {
    id: "r8",
    title: "Audit & Compliance Report",
    description: "Academic calendar compliance, departmental audit scores, and policy adherence summary.",
    icon: FileText,
    formats: ["PDF"],
    lastGenerated: "1 week ago",
    category: "administrative",
    status: "available",
  },
];

const CATEGORY_LABELS: Record<string, string> = {
  academic: "Academic",
  faculty: "Faculty",
  student: "Student",
  administrative: "Administrative",
};

const FORMAT_COLORS: Record<string, string> = {
  PDF: "bg-red-50 text-red-700 border-red-200",
  Excel: "bg-emerald-50 text-emerald-700 border-emerald-200",
  CSV: "bg-blue-50 text-blue-700 border-blue-200",
};

export default function DeanReportsPage() {
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [academicYear, setAcademicYear] = useState("2024-25");
  const [term, setTerm] = useState("1");
  const [deptFilter, setDeptFilter] = useState("all");
  const [generating, setGenerating] = useState<string | null>(null);

  const filtered = REPORTS.filter(
    (r) => categoryFilter === "all" || r.category === categoryFilter
  );

  const handleGenerate = (id: string) => {
    setGenerating(id);
    setTimeout(() => setGenerating(null), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Reports</h1>
        <p className="text-sm text-slate-500 mt-0.5">Generate and download academic reports</p>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Report Filters</div>
        <div className="flex flex-wrap gap-3">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Academic Year</label>
            <select
              className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
            >
              <option value="2024-25">2024-25</option>
              <option value="2023-24">2023-24</option>
              <option value="2022-23">2022-23</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Term</label>
            <select
              className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
            >
              <option value="1">Term 1</option>
              <option value="2">Term 2</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Department</label>
            <select
              className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
            >
              <option value="all">All Departments</option>
              {DEPT_PERF.map((d) => (
                <option key={d.id} value={d.shortName}>{d.shortName}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Category</label>
            <select
              className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">All Categories</option>
              {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Total Reports",   value: REPORTS.length,         color: "text-indigo-600" },
          { label: "Available Now",   value: REPORTS.filter((r) => r.status === "available").length, color: "text-emerald-600" },
          { label: "Scheduled",       value: REPORTS.filter((r) => r.status === "scheduled").length, color: "text-amber-600"  },
          { label: "Report Types",    value: Object.keys(CATEGORY_LABELS).length, color: "text-slate-700" },
        ].map((item) => (
          <div key={item.label} className="bg-white border border-slate-200 rounded-xl p-3 text-center">
            <div className={`text-2xl font-bold ${item.color}`}>{item.value}</div>
            <div className="text-xs text-slate-500 mt-0.5">{item.label}</div>
          </div>
        ))}
      </div>

      {/* Report cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((report) => {
          const Icon = report.icon;
          const isGenerating = generating === report.id;
          return (
            <div
              key={report.id}
              className="bg-white border border-slate-200 rounded-xl p-5 hover:border-indigo-200 hover:shadow-sm transition-all"
            >
              <div className="flex items-start gap-3">
                <div className="p-2 bg-indigo-50 rounded-lg shrink-0">
                  <Icon size={18} className="text-indigo-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-800 leading-tight">{report.title}</h3>
                    <Badge
                      variant={report.category === "academic" ? "info" : report.category === "faculty" ? "purple" : report.category === "student" ? "success" : "neutral"}
                      size="sm"
                    >
                      {CATEGORY_LABELS[report.category]}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{report.description}</p>

                  {/* Formats + last generated */}
                  <div className="mt-3 flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-1.5">
                      {report.formats.map((fmt) => (
                        <span
                          key={fmt}
                          className={`text-xs border rounded px-1.5 py-0.5 font-medium ${FORMAT_COLORS[fmt]}`}
                        >
                          {fmt}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-slate-400">
                      <Clock size={11} />
                      <span>{report.lastGenerated}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-3.5 flex items-center gap-2">
                    <button
                      className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-all ${
                        isGenerating
                          ? "bg-indigo-100 text-indigo-400 cursor-not-allowed"
                          : "bg-indigo-600 text-white hover:bg-indigo-700"
                      }`}
                      onClick={() => handleGenerate(report.id)}
                      disabled={isGenerating}
                    >
                      {isGenerating ? (
                        <>
                          <RefreshCw size={12} className="animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <RefreshCw size={12} />
                          Generate
                        </>
                      )}
                    </button>
                    <button
                      className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border transition-all ${
                        report.status === "available"
                          ? "border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600"
                          : "border-slate-100 text-slate-300 cursor-not-allowed"
                      }`}
                      disabled={report.status !== "available"}
                      title={report.status !== "available" ? "Generate the report first" : undefined}
                    >
                      <Download size={12} />
                      Download
                    </button>
                    {report.status === "scheduled" && (
                      <span className="text-xs text-amber-600 flex items-center gap-1">
                        <Clock size={11} />
                        Scheduled
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bulk actions */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-slate-700">Bulk Report Generation</div>
          <div className="text-xs text-slate-500 mt-0.5">
            Generate all available reports for {academicYear} Term {term}
            {deptFilter !== "all" ? ` — ${deptFilter}` : " — All Departments"}
          </div>
        </div>
        <div className="flex gap-2">
          <button className="text-sm font-medium px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600 transition-all flex items-center gap-2">
            <Download size={14} />
            Download All
          </button>
          <button className="text-sm font-medium px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-all flex items-center gap-2">
            <RefreshCw size={14} />
            Generate All
          </button>
        </div>
      </div>
    </div>
  );
}
