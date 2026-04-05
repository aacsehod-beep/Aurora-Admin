"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionCard } from "@/components/ui/PageHeader";
import { Tabs } from "@/components/ui/Tabs";
import { GradeBadge } from "@/components/ui/GradeBadge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Button } from "@/components/ui/Button";
import { MOCK_USERS, MOCK_SUBJECTS, MOCK_ASSESSMENTS } from "@/lib/constants";
import { getLetterGrade, getPercentage } from "@/lib/utils";
import { cn } from "@/lib/utils";

const STUDENTS = MOCK_USERS.filter((u) => u.role === "student");
const ACTIVE_SUBJECT = MOCK_SUBJECTS[0];

// Fabricate student marks
const STUDENT_MARKS = STUDENTS.map((student, si) => ({
  student,
  weeks: MOCK_ASSESSMENTS.slice(0, 5).map((a, ai) => ({
    weekNumber: a.weekNumber,
    maxMarks: a.maxMarks,
    obtained: Math.min(a.maxMarks, Math.floor(12 + (si * 3 + ai * 5) % (a.maxMarks - 5))),
  })),
  get total() {
    return this.weeks.reduce((acc, w) => acc + w.obtained, 0);
  },
  get maxTotal() {
    return MOCK_ASSESSMENTS.slice(0, 5).reduce((acc, a) => acc + a.maxMarks, 0);
  },
}));

const SUBJECT_TABS = MOCK_SUBJECTS.map((s) => ({ key: s.id, label: s.code }));

export default function FacultyGradebookPage() {
  const [activeSubject, setActiveSubject] = useState(MOCK_SUBJECTS[0].id);
  const weeks = MOCK_ASSESSMENTS.slice(0, 5);

  return (
    <div className="space-y-6">
      <PageHeader title="Gradebook" subtitle="Enter and manage student marks">
        <Button variant="outline" icon={<Download className="w-4 h-4" />}>Export</Button>
      </PageHeader>

      <SectionCard>
        <Tabs tabs={SUBJECT_TABS} active={activeSubject} onChange={setActiveSubject} className="mb-6" />

        {/* Gradebook Matrix */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[800px]">
            <thead>
              <tr className="border-b-2 border-slate-200">
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 sticky left-0 bg-white">Student</th>
                {weeks.map((w) => (
                  <th key={w.id} className="px-3 py-3 text-center text-xs font-semibold text-slate-500 whitespace-nowrap">
                    <div>W{w.weekNumber}</div>
                    <div className="text-slate-400 font-normal">/{w.maxMarks}</div>
                  </th>
                ))}
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-700">Total</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-700">%</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-700">Grade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {STUDENT_MARKS.map(({ student, weeks: sWeeks, total, maxTotal }) => {
                const pct = getPercentage(total, maxTotal);
                const { grade } = getLetterGrade(pct);
                return (
                  <tr key={student.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 sticky left-0 bg-white hover:bg-slate-50">
                      <div>
                        <p className="font-medium text-slate-800 text-sm">{student.name}</p>
                        <p className="text-xs text-slate-400 font-mono">{student.enrollmentNo}</p>
                      </div>
                    </td>
                    {sWeeks.map((week, wi) => (
                      <td key={wi} className="px-3 py-3 text-center">
                        <span className={cn(
                          "font-semibold text-sm",
                          getPercentage(week.obtained, week.maxMarks) >= 60 ? "text-green-700" :
                          getPercentage(week.obtained, week.maxMarks) >= 45 ? "text-amber-700" : "text-red-600"
                        )}>
                          {week.obtained}
                        </span>
                      </td>
                    ))}
                    <td className="px-4 py-3 text-center font-bold text-slate-800">
                      {total}/{maxTotal}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center gap-2 justify-center">
                        <ProgressBar value={pct} max={100} size="sm" color={pct >= 75 ? "green" : pct >= 50 ? "indigo" : "amber"} className="w-16" />
                        <span className="text-xs tabular-nums w-8">{pct}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <GradeBadge grade={grade} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}
