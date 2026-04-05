"use client";

import { Download } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionCard } from "@/components/ui/PageHeader";
import { GradeBadge } from "@/components/ui/GradeBadge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Button } from "@/components/ui/Button";
import { MOCK_USERS, MOCK_SUBJECTS, MOCK_ASSESSMENTS } from "@/lib/constants";
import { getLetterGrade, getPercentage } from "@/lib/utils";
import { cn } from "@/lib/utils";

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

export default function AdminGradebookPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Gradebook (Admin)" subtitle="View all student grades across subjects">
        <Button variant="outline" icon={<Download className="w-4 h-4" />}>Export All</Button>
      </PageHeader>

      {GRADEBOOK.map(({ subject, rows }) => (
        <SectionCard
          key={subject.id}
          title={`${subject.name} · ${subject.code}`}
          subtitle={`${subject.credits} credits · Semester ${subject.semester}`}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500">Student</th>
                  <th className="px-4 py-2.5 text-center text-xs font-semibold text-slate-500">Total</th>
                  <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 w-40">Internal %</th>
                  <th className="px-4 py-2.5 text-center text-xs font-semibold text-slate-500">Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map(({ student, total, maxTotal, pct, grade }) => (
                  <tr key={student.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold">
                          {student.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                        </div>
                        <div>
                          <p className="font-medium text-slate-800 text-sm">{student.name}</p>
                          <p className="text-xs text-slate-400 font-mono">{student.enrollmentNo}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center font-semibold">{total}/{maxTotal}</td>
                    <td className="px-4 py-3">
                      <ProgressBar
                        value={pct}
                        max={100}
                        size="sm"
                        showLabel
                        color={pct >= 75 ? "green" : pct >= 50 ? "indigo" : "amber"}
                      />
                    </td>
                    <td className="px-4 py-3 text-center">
                      <GradeBadge grade={grade} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      ))}
    </div>
  );
}
