"use client";

import { Plus } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionCard } from "@/components/ui/PageHeader";
import { DataTable } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Button";
import { MOCK_SECTIONS, MOCK_PROGRAMS, MOCK_TERMS } from "@/lib/constants";
import { StatusBadge } from "@/components/ui/Badge";

export default function HodSectionsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Sections" subtitle="Manage class sections in your department">
        <Button icon={<Plus className="w-4 h-4" />}>Add Section</Button>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {MOCK_SECTIONS.map((section) => {
          const program = MOCK_PROGRAMS.find((p) => p.id === section.programId);
          const term = MOCK_TERMS.find((t) => t.id === section.termId);
          return (
            <div key={section.id} className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center text-3xl font-bold">
                  {section.name}
                </div>
                <StatusBadge status={term?.status ?? "upcoming"} />
              </div>
              <div className="space-y-1.5 text-sm">
                <p className="font-semibold text-slate-800">{program?.name}</p>
                <p className="text-xs text-slate-500">Year {section.year} · Semester {section.semester}</p>
                <p className="text-xs text-slate-500">Capacity: {section.capacity} students</p>
                <p className="text-xs text-slate-500">{term?.label}</p>
              </div>
              <div className="mt-4 flex gap-2">
                <Button variant="outline" size="sm" className="flex-1">Timetable</Button>
                <Button variant="ghost" size="sm" className="flex-1">Students</Button>
              </div>
            </div>
          );
        })}
      </div>

      <SectionCard title="Sections Table">
        <DataTable
          data={MOCK_SECTIONS}
          columns={[
            { key: "name", header: "Section", className: "font-bold text-xl text-indigo-600 w-20 text-center" },
            { key: "programId", header: "Program", render: (val) => MOCK_PROGRAMS.find((p) => p.id === val)?.name ?? "—" },
            { key: "year", header: "Year" },
            { key: "semester", header: "Semester" },
            { key: "capacity", header: "Capacity" },
            {
              key: "termId",
              header: "Term",
              render: (val) => MOCK_TERMS.find((t) => t.id === val)?.label ?? "—",
            },
          ]}
        />
      </SectionCard>
    </div>
  );
}
