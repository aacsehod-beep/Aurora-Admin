"use client";

import { useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionCard } from "@/components/ui/PageHeader";
import { Tabs } from "@/components/ui/Tabs";
import { TimetableGrid } from "@/components/timetable/TimetableGrid";
import { StatusBadge } from "@/components/ui/Badge";
import { MOCK_SECTIONS, MOCK_TERMS, MOCK_TIMETABLE } from "@/lib/constants";

export default function HodTimetablePage() {
  const [activeSection, setActiveSection] = useState(MOCK_SECTIONS[0].id);
  const activeTerm = MOCK_TERMS.find((t) => t.status === "active");

  const tabs = MOCK_SECTIONS.map((s) => ({
    key: s.id,
    label: `Section ${s.name}`,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Timetable"
        subtitle={`${activeTerm?.label} · B.Tech CSE`}
      >
        {activeTerm && <StatusBadge status={activeTerm.status} />}
      </PageHeader>

      <div className="grid grid-cols-3 gap-4">
        {MOCK_SECTIONS.map((s) => {
          const count = MOCK_TIMETABLE.filter((e) => e.sectionId === s.id).length;
          return (
            <SectionCard key={s.id}>
              <p className="text-xs text-slate-500 font-medium">Section {s.name} · Weekly Classes</p>
              <p className="text-2xl font-bold text-slate-800 mt-1">{count}</p>
            </SectionCard>
          );
        })}
      </div>

      <SectionCard>
        <Tabs tabs={tabs} active={activeSection} onChange={setActiveSection} className="mb-5" />
        <TimetableGrid sectionId={activeSection} />
      </SectionCard>
    </div>
  );
}
