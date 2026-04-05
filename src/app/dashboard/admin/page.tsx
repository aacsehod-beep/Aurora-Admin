"use client";

import { Building2, Users, BookOpen, GraduationCap, CalendarDays, TrendingUp, Layers, ClipboardList } from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionCard } from "@/components/ui/PageHeader";
import { DataTable } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/Badge";
import { WeekProgress } from "@/components/ui/ProgressBar";
import { MOCK_SCHOOLS, MOCK_DEPARTMENTS, MOCK_TERMS, MOCK_USERS, MOCK_ACADEMIC_YEAR } from "@/lib/constants";
import { formatDate } from "@/lib/utils";

export default function AdminDashboard() {
  const activeTerm = MOCK_TERMS.find((t) => t.status === "active");
  const totalStudents = MOCK_USERS.filter((u) => u.role === "student").length;
  const totalFaculty = MOCK_USERS.filter((u) => u.role === "faculty").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="System Overview"
        subtitle={`Academic Year ${MOCK_ACADEMIC_YEAR.label} · ${activeTerm?.label ?? "No active term"}`}
      />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Schools" value={MOCK_SCHOOLS.length} icon={<Building2 className="w-5 h-5" />} change="+1 this year" trend="up" />
        <StatCard label="Departments" value={MOCK_DEPARTMENTS.length} icon={<Layers className="w-5 h-5" />} />
        <StatCard label="Students" value={totalStudents} icon={<GraduationCap className="w-5 h-5" />} change="+14% vs last year" trend="up" />
        <StatCard label="Faculty" value={totalFaculty} icon={<Users className="w-5 h-5" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Term Progress */}
        {activeTerm && (
          <SectionCard title="Active Term Progress" subtitle={activeTerm.label} className="col-span-1">
            <div className="space-y-4">
              <WeekProgress currentWeek={activeTerm.currentWeek} />
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-xs text-slate-500">Start Date</p>
                  <p className="font-medium text-slate-800">{formatDate(activeTerm.startDate)}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-xs text-slate-500">End Date</p>
                  <p className="font-medium text-slate-800">{formatDate(activeTerm.endDate)}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-xs text-slate-500">Current Week</p>
                  <p className="font-bold text-indigo-600 text-lg">{activeTerm.currentWeek}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-xs text-slate-500">Status</p>
                  <StatusBadge status={activeTerm.status} />
                </div>
              </div>
            </div>
          </SectionCard>
        )}

        {/* Schools */}
        <SectionCard title="Schools" className="col-span-1 lg:col-span-2">
          <DataTable
            data={MOCK_SCHOOLS}
            columns={[
              { key: "code", header: "Code", className: "font-mono font-medium text-indigo-600 w-20" },
              { key: "name", header: "School Name" },
              {
                key: "id",
                header: "Departments",
                render: (_, row) => {
                  const count = MOCK_DEPARTMENTS.filter((d) => d.schoolId === row.id).length;
                  return <span className="font-medium">{count}</span>;
                },
              },
            ]}
          />
        </SectionCard>
      </div>

      {/* Departments */}
      <SectionCard title="Departments" subtitle="All departments across schools">
        <DataTable
          data={MOCK_DEPARTMENTS}
          columns={[
            { key: "code", header: "Code", className: "font-mono font-medium text-indigo-600 w-24" },
            { key: "name", header: "Department" },
            {
              key: "schoolId",
              header: "School",
              render: (val) => MOCK_SCHOOLS.find((s) => s.id === val)?.name ?? "—",
            },
            {
              key: "hodId",
              header: "HOD",
              render: (val) => MOCK_USERS.find((u) => u.id === val)?.name ?? "—",
            },
          ]}
        />
      </SectionCard>
    </div>
  );
}
