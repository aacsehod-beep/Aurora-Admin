"use client";

import { PageHeader } from "@/components/ui/PageHeader";
import { SectionCard } from "@/components/ui/PageHeader";
import { TimetableGrid } from "@/components/timetable/TimetableGrid";
import { StatusBadge } from "@/components/ui/Badge";
import { MOCK_TERMS, MOCK_TIMETABLE, MOCK_USERS } from "@/lib/constants";

const FACULTY_ID = "usr-fac-1";

export default function FacultyTimetablePage() {
  const activeTerm = MOCK_TERMS.find((t) => t.status === "active");
  const facultyUser = MOCK_USERS.find((u) => u.id === FACULTY_ID);
  const entries = MOCK_TIMETABLE.filter((e) => e.facultyId === FACULTY_ID);
  const subjectIds = [...new Set(entries.map((e) => e.subjectId))];
  const sectionIds = [...new Set(entries.map((e) => e.sectionId))];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Timetable"
        subtitle={`${activeTerm?.label} · ${facultyUser?.name}`}
      >
        {activeTerm && <StatusBadge status={activeTerm.status} />}
      </PageHeader>

      <div className="grid grid-cols-3 gap-4">
        <SectionCard>
          <p className="text-xs text-slate-500 font-medium">Subjects Teaching</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{subjectIds.length}</p>
        </SectionCard>
        <SectionCard>
          <p className="text-xs text-slate-500 font-medium">Weekly Classes</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{entries.length}</p>
        </SectionCard>
        <SectionCard>
          <p className="text-xs text-slate-500 font-medium">Sections</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{sectionIds.length}</p>
        </SectionCard>
      </div>

      <SectionCard title="Weekly Schedule" subtitle="Your assigned classes across all sections">
        <TimetableGrid facultyId={FACULTY_ID} />
      </SectionCard>
    </div>
  );
}
