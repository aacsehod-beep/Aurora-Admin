"use client";

import { PageHeader } from "@/components/ui/PageHeader";
import { SectionCard } from "@/components/ui/PageHeader";
import { TimetableGrid } from "@/components/timetable/TimetableGrid";
import { StatusBadge } from "@/components/ui/Badge";
import { MOCK_TERMS, MOCK_TIMETABLE, MOCK_SUBJECTS, MOCK_SECTIONS } from "@/lib/constants";

const SECTION_ID = "sec-1";

export default function StudentTimetablePage() {
  const activeTerm = MOCK_TERMS.find((t) => t.status === "active");
  const section = MOCK_SECTIONS.find((s) => s.id === SECTION_ID);
  const entries = MOCK_TIMETABLE.filter((e) => e.sectionId === SECTION_ID);
  const subjectIds = [...new Set(entries.map((e) => e.subjectId))];
  const subjects = MOCK_SUBJECTS.filter((s) => subjectIds.includes(s.id));
  const totalCredits = subjects.reduce((sum, s) => sum + s.credits, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Timetable"
        subtitle={`${activeTerm?.label} · Section ${section?.name}`}
      >
        {activeTerm && <StatusBadge status={activeTerm.status} />}
      </PageHeader>

      <div className="grid grid-cols-3 gap-4">
        <SectionCard>
          <p className="text-xs text-slate-500 font-medium">Subjects Enrolled</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{subjects.length}</p>
        </SectionCard>
        <SectionCard>
          <p className="text-xs text-slate-500 font-medium">Weekly Classes</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{entries.length}</p>
        </SectionCard>
        <SectionCard>
          <p className="text-xs text-slate-500 font-medium">Total Credits</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{totalCredits}</p>
        </SectionCard>
      </div>

      <SectionCard title="Weekly Class Schedule">
        <TimetableGrid sectionId={SECTION_ID} />
      </SectionCard>
    </div>
  );
}
