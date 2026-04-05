"use client";

import { PageHeader } from "@/components/ui/PageHeader";
import { SectionCard } from "@/components/ui/PageHeader";
import { DataTable } from "@/components/ui/DataTable";
import { Badge } from "@/components/ui/Badge";
import { GradeBadge } from "@/components/ui/GradeBadge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { MOCK_USERS, MOCK_SUBJECTS, MOCK_ASSESSMENTS } from "@/lib/constants";
import { getLetterGrade, getPercentage } from "@/lib/utils";
import { useState } from "react";
import { Download } from "lucide-react";

const STUDENTS = MOCK_USERS.filter((u) => u.role === "student");

const GRADEBOOK = MOCK_SUBJECTS.map((subject) => ({
  subject,
  rows: STUDENTS.map((student, si) => {
    const assessments = MOCK_ASSESSMENTS.filter((a) => a.subjectId === subject.id);
    const marks = assessments.map((a, ai) => ({
      obtained: Math.min(a.maxMarks, 10 + (si * 4 + ai * 6) % (a.maxMarks - 5)),
      max: a.maxMarks,
    }));
    const total = marks.reduce((a, m) => a + m.obtained, 0);
    const maxTotal = marks.reduce((a, m) => a + m.max, 0);
    const pct = getPercentage(total, maxTotal);
    const { grade } = getLetterGrade(pct);
    return { student, marks, total, maxTotal, pct, grade };
  }),
}));

export default function HodGradebookPage() {
  const [activeSubject, setActiveSubject] = useState(MOCK_SUBJECTS[0].id);
  const tabs = MOCK_SUBJECTS.map((s) => ({ key: s.id, label: s.code }));
  const current = GRADEBOOK.find((g) => g.subject.id === activeSubject)!;

  return (
    <div className="space-y-6">
      <PageHeader title="Gradebook" subtitle="Department-wide student performance">
        <Button variant="outline" icon={<Download className="w-4 h-4" />}>Export</Button>
      </PageHeader>
      <SectionCard>
        <Tabs tabs={tabs} active={activeSubject} onChange={setActiveSubject} className="mb-5" />
        {current && (
          <DataTable
            data={current.rows}
            columns={[
              {
                key: "student",
                header: "Student",
                render: (val) => (
                  <div>
                    <p className="font-medium text-slate-800">{(val as { name: string }).name}</p>
                    <p className="text-xs text-slate-400 font-mono">{(val as { enrollmentNo?: string }).enrollmentNo}</p>
                  </div>
                ),
              },
              {
                key: "total",
                header: "Total",
                render: (val, row) => `${val}/${(row as { maxTotal: number }).maxTotal}`,
              },
              {
                key: "pct",
                header: "Percentage",
                render: (val, row) => (
                  <ProgressBar value={val as number} max={100} size="sm" showLabel color={(val as number) >= 75 ? "green" : "indigo"} />
                ),
              },
              {
                key: "grade",
                header: "Grade",
                render: (val) => <GradeBadge grade={val as string} />,
              },
            ]}
          />
        )}
      </SectionCard>
    </div>
  );
}
