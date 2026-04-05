"use client";
import { useState } from "react";
import { BarChart3, Users, BookOpen, GraduationCap, Award } from "lucide-react";
import { PageHeader, SectionCard } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/Badge";
import { Tabs } from "@/components/ui/Tabs";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { MOCK_SCHOOLS, MOCK_DEPARTMENTS, MOCK_PROGRAMS, MOCK_USERS, MOCK_ASSESSMENTS, MOCK_SUBJECTS } from "@/lib/constants";

const students = MOCK_USERS.filter((u) => u.role === "student");
const faculty = MOCK_USERS.filter((u) => u.role === "faculty");

const DEPT_STATS = MOCK_DEPARTMENTS.map((dept) => ({
  dept,
  facultyCount: faculty.filter((f) => f.departmentId === dept.id).length,
  studentCount: students.length,
  avgGrade: (Math.random() * 15 + 70).toFixed(1),
  submissionRate: Math.round(Math.random() * 20 + 75),
}));

const PROGRAM_STATS = MOCK_PROGRAMS.map((prog) => ({
  prog,
  enrollment: Math.round(Math.random() * 30 + 40),
  passRate: Math.round(Math.random() * 10 + 85),
  avgScore: (Math.random() * 10 + 70).toFixed(1),
}));

export default function AdminReportsPage() {
  const [activeTab, setActiveTab] = useState("overview");

  const tabs = [
    { key: "overview", label: "Overview" },
    { key: "departments", label: "Departments" },
    { key: "programs", label: "Programs" },
    { key: "assessments", label: "Assessments" },
  ];

  const publishedCount = MOCK_ASSESSMENTS.filter((a) => a.isPublished).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        subtitle="University-wide academic performance insights"
        icon={<BarChart3 className="w-5 h-5 text-indigo-600" />}
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Students" value={students.length} icon={<GraduationCap className="w-5 h-5" />} trend="up" change="+12 this term" />
        <StatCard label="Faculty Members" value={faculty.length} icon={<Users className="w-5 h-5" />} trend="neutral" />
        <StatCard label="Active Programs" value={MOCK_PROGRAMS.length} icon={<BookOpen className="w-5 h-5" />} trend="neutral" />
        <StatCard label="Published Assessments" value={publishedCount} icon={<Award className="w-5 h-5" />} trend="up" change={`${MOCK_ASSESSMENTS.length - publishedCount} drafts`} />
      </div>

      <SectionCard>
        <Tabs tabs={tabs} active={activeTab} onChange={setActiveTab} className="mb-6" />

        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {MOCK_SCHOOLS.map((s) => (
                <div key={s.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50">
                  <p className="font-semibold text-slate-800 mb-1">{s.name}</p>
                  <p className="text-xs text-slate-500 mb-3">{s.code}</p>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-slate-600"><span>Departments</span><span className="font-medium">{MOCK_DEPARTMENTS.filter((d) => d.schoolId === s.id).length}</span></div>
                    <div className="flex justify-between text-xs text-slate-600"><span>Programs</span><span className="font-medium">{MOCK_PROGRAMS.filter((p) => MOCK_DEPARTMENTS.some((d) => d.schoolId === s.id && d.id === p.departmentId)).length}</span></div>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-700 mb-3">Submission Rate by Subject</p>
              <div className="space-y-3">
                {["Data Structures","Database Systems","Computer Networks","Software Engineering"].map((sub, i) => {
                  const rate = [88, 92, 75, 84][i];
                  return (
                    <div key={sub} className="flex items-center gap-3">
                      <span className="text-xs text-slate-600 w-44 shrink-0">{sub}</span>
                      <ProgressBar value={rate} max={100} className="flex-1" />
                      <span className="text-xs font-medium text-slate-700 w-10 text-right">{rate}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === "departments" && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  {["Department","Faculty","Students","Avg Score","Submission Rate"].map((h,i) => <th key={i} className="text-left py-2.5 px-3 font-semibold text-slate-500 text-xs uppercase tracking-wide">{h}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {DEPT_STATS.map(({ dept, facultyCount, studentCount, avgGrade, submissionRate }) => (
                  <tr key={dept.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-3 font-medium text-slate-800">{dept.name}</td>
                    <td className="py-3 px-3 text-slate-600">{facultyCount}</td>
                    <td className="py-3 px-3 text-slate-600">{studentCount}</td>
                    <td className="py-3 px-3 font-medium text-indigo-600">{avgGrade}%</td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <ProgressBar value={submissionRate} max={100} className="w-24" />
                        <span className="text-xs text-slate-600">{submissionRate}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "programs" && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  {["Program","Enrollment","Pass Rate","Avg Score","Status"].map((h,i) => <th key={i} className="text-left py-2.5 px-3 font-semibold text-slate-500 text-xs uppercase tracking-wide">{h}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {PROGRAM_STATS.map(({ prog, enrollment, passRate, avgScore }) => (
                  <tr key={prog.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-3 font-medium text-slate-800">{prog.name}</td>
                    <td className="py-3 px-3 text-slate-600">{enrollment}</td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <ProgressBar value={passRate} max={100} className="w-20" color={passRate >= 90 ? "green" : passRate >= 80 ? "indigo" : "amber"} />
                        <span className="text-xs text-slate-600">{passRate}%</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 font-medium text-indigo-600">{avgScore}%</td>
                    <td className="py-3 px-3"><Badge variant={passRate >= 90 ? "success" : passRate >= 80 ? "info" : "warning"}>{passRate >= 90 ? "Excellent" : passRate >= 80 ? "Good" : "Needs Attention"}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "assessments" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Total Templates", value: MOCK_ASSESSMENTS.length, color: "bg-blue-50 text-blue-700" },
                { label: "Published", value: publishedCount, color: "bg-green-50 text-green-700" },
                { label: "Drafts", value: MOCK_ASSESSMENTS.length - publishedCount, color: "bg-orange-50 text-orange-700" },
                { label: "Avg Max Marks", value: Math.round(MOCK_ASSESSMENTS.reduce((s, a) => s + a.maxMarks, 0) / MOCK_ASSESSMENTS.length), color: "bg-purple-50 text-purple-700" },
              ].map((item) => (
                <div key={item.label} className={`p-4 rounded-xl ${item.color} bg-opacity-50`}>
                  <p className="text-2xl font-bold">{item.value}</p>
                  <p className="text-xs font-medium mt-1">{item.label}</p>
                </div>
              ))}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    {["Assessment","Subject","Week","Type","Max Marks","Status"].map((h,i) => <th key={i} className="text-left py-2.5 px-3 font-semibold text-slate-500 text-xs uppercase tracking-wide">{h}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {MOCK_ASSESSMENTS.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50/60">
                      <td className="py-3 px-3 font-medium text-slate-800 max-w-[180px] truncate">{a.title}</td>
                      <td className="py-3 px-3"><Badge variant="info">{MOCK_SUBJECTS.find((s) => s.id === a.subjectId)?.code ?? "—"}</Badge></td>
                      <td className="py-3 px-3 text-center"><Badge variant="neutral">W{a.weekNumber}</Badge></td>
                      <td className="py-3 px-3 text-slate-600 capitalize">{a.type}</td>
                      <td className="py-3 px-3 text-center font-medium text-slate-700">{a.maxMarks}</td>
                      <td className="py-3 px-3"><Badge variant={a.isPublished ? "success" : "warning"}>{a.isPublished ? "Published" : "Draft"}</Badge></td>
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
