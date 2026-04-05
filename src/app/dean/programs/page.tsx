"use client";

import { PageHeader } from "@/components/ui/PageHeader";
import { SectionCard } from "@/components/ui/PageHeader";
import { DataTable } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/Badge";
import { MOCK_PROGRAMS, MOCK_DEPARTMENTS } from "@/lib/constants";

export default function DeanProgramsPage() {
  const myDepts = new Set(MOCK_DEPARTMENTS.filter((d) => d.schoolId === "sch-1").map((d) => d.id));
  const myPrograms = MOCK_PROGRAMS.filter((p) => myDepts.has(p.departmentId));

  return (
    <div className="space-y-6">
      <PageHeader title="Programs" subtitle="Academic programs under School of Engineering" />
      <SectionCard>
        <DataTable
          data={myPrograms}
          columns={[
            { key: "code", header: "Code", className: "font-mono font-medium text-indigo-600" },
            { key: "name", header: "Program" },
            {
              key: "departmentId",
              header: "Department",
              render: (val) => MOCK_DEPARTMENTS.find((d) => d.id === val)?.name ?? "—",
            },
            {
              key: "type",
              header: "Type",
              render: (val) => <StatusBadge status={val as string} />,
            },
            { key: "duration", header: "Duration (Yrs)", className: "text-center" },
          ]}
        />
      </SectionCard>
    </div>
  );
}
