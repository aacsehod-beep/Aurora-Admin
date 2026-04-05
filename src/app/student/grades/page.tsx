"use client";

import { useState } from "react";
import { TrendingUp, TrendingDown, Minus, Award, AlertTriangle, BookOpen } from "lucide-react";
import { PageHeader, SectionCard } from "@/components/ui/PageHeader";
import { Tabs } from "@/components/ui/Tabs";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { GradeBadge } from "@/components/ui/GradeBadge";
import { STUDENT_SUBJECTS, STUDENT_ASSESSMENTS, STUDENT_PROFILE } from "@/lib/mock-student";
import { getLetterGrade, getPercentage } from "@/lib/utils";
import { cn } from "@/lib/utils";

// ─── Helpers ──────────────────────────────────────────────────────────────
function typeColor(type: string) {
  if (type === "quiz")       return "bg-indigo-100 text-indigo-700";
  if (type === "assignment") return "bg-blue-100 text-blue-700";
  if (type === "lab")        return "bg-purple-100 text-purple-700";
  if (type === "midterm" || type === "term-test") return "bg-red-100 text-red-700";
  return "bg-slate-100 text-slate-600";
}

// ─── Computed ─────────────────────────────────────────────────────────────
const subjectData = STUDENT_SUBJECTS.map((subj) => {
  const assessments = STUDENT_ASSESSMENTS.filter((a) => a.subjectId === subj.id);
  const graded = assessments.filter((a) => a.marksObtained !== undefined);
  const obtained = graded.reduce((s, a) => s + (a.marksObtained ?? 0), 0);
  const max = graded.reduce((s, a) => s + a.maxMarks, 0);
  const pct = max > 0 ? getPercentage(obtained, max) : 0;
  const { grade, label } = getLetterGrade(pct);
  return { subj, assessments, graded, obtained, max, pct, grade, label };
});

const overallPct = subjectData.filter((s) => s.max > 0).length > 0
  ? Math.round(
      subjectData.filter((s) => s.max > 0).reduce((acc, s) => acc + s.pct, 0) /
      subjectData.filter((s) => s.max > 0).length
    )
  : 0;

const typeAvgs = (["quiz", "assignment", "lab"] as const).map((type) => {
  const items = STUDENT_ASSESSMENTS.filter((a) => a.type === type && a.marksObtained !== undefined);
  const obtained = items.reduce((s, a) => s + (a.marksObtained ?? 0), 0);
  const max = items.reduce((s, a) => s + a.maxMarks, 0);
  const pct = max > 0 ? getPercentage(obtained, max) : 0;
  return { type, pct, obtained, max, count: items.length };
});

const TABS = [
  { key: "gradebook",   label: "Gradebook" },
  { key: "performance", label: "Performance" },
];

// ─── Component ────────────────────────────────────────────────────────────
export default function StudentGradesPage() {
  const [active, setActive] = useState("gradebook");
  const weakSubjects = subjectData.filter((s) => s.pct > 0 && s.pct < 70);
  const { grade: overallGrade, label: overallLabel } = getLetterGrade(overallPct);

  return (
    <div className="space-y-6">
      <PageHeader title="My Grades" subtitle="Subject-wise marks, assessment breakdown, and performance analysis" />

      <Tabs tabs={TABS} active={active} onChange={setActive} />

      {/* ── GRADEBOOK TAB ── */}
      {active === "gradebook" && (
        <div className="space-y-6">
          {/* Summary cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-xl p-4 text-white col-span-2">
              <p className="text-xs opacity-70">Overall Performance</p>
              <div className="flex items-end gap-3 mt-1">
                <span className="text-4xl font-bold">{overallPct}%</span>
                <div className="pb-1">
                  <GradeBadge grade={overallGrade} className="bg-white/20 text-white border-white/30" />
                </div>
              </div>
              <p className="text-xs opacity-70 mt-1">{overallLabel} · {STUDENT_SUBJECTS.length} subjects</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4 text-center">
              <p className="text-xs text-slate-500">CGPA</p>
              <p className="text-3xl font-bold text-indigo-600 mt-1">{STUDENT_PROFILE.cgpa}</p>
              <div className="flex items-center justify-center gap-1 text-xs text-emerald-600 mt-1">
                <TrendingUp size={11} /> +0.2 this term
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4 text-center">
              <p className="text-xs text-slate-500">Attendance</p>
              <p className="text-3xl font-bold text-slate-800 mt-1">{STUDENT_PROFILE.attendance}%</p>
              <p className="text-xs text-slate-400 mt-1">Semester {STUDENT_PROFILE.semester}</p>
            </div>
          </div>

          {/* Per-subject gradebook */}
          {subjectData.map(({ subj, assessments, graded, obtained, max, pct, grade }) => (
            <SectionCard
              key={subj.id}
              title={`${subj.subjectName} (${subj.subjectCode})`}
              subtitle={`${subj.credits} credits · ${subj.type} · Faculty: ${subj.facultyName}`}
              action={
                graded.length > 0 ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">{pct}%</span>
                    <GradeBadge grade={grade} />
                  </div>
                ) : undefined
              }
            >
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="text-left text-xs font-medium text-slate-500 pb-2 pr-4">Assessment</th>
                      <th className="text-center text-xs font-medium text-slate-500 pb-2 px-3">Wk</th>
                      <th className="text-center text-xs font-medium text-slate-500 pb-2 px-3">Type</th>
                      <th className="text-center text-xs font-medium text-slate-500 pb-2 px-3">Max</th>
                      <th className="text-center text-xs font-medium text-slate-500 pb-2 px-3">Obtained</th>
                      <th className="text-left text-xs font-medium text-slate-500 pb-2 px-3 min-w-28">Progress</th>
                      <th className="text-left text-xs font-medium text-slate-500 pb-2 pl-3">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {assessments.map((a) => {
                      const aPct = a.marksObtained !== undefined
                        ? getPercentage(a.marksObtained, a.maxMarks)
                        : null;
                      return (
                        <tr key={a.id} className={cn(
                          "transition-colors",
                          a.status === "missed" ? "bg-red-50/30 opacity-60" : "hover:bg-slate-50"
                        )}>
                          <td className="py-2.5 pr-4">
                            <div className="text-sm text-slate-800">{a.title}</div>
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <span className="w-7 h-7 inline-flex items-center justify-center rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">
                              {a.weekNumber === 11 ? "E" : a.weekNumber}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", typeColor(a.type))}>
                              {a.type}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-center text-xs text-slate-500">{a.maxMarks}</td>
                          <td className="py-2.5 px-3 text-center">
                            {a.marksObtained !== undefined ? (
                              <span className={cn(
                                "font-bold text-sm",
                                aPct !== null && aPct >= 75 ? "text-emerald-700" :
                                aPct !== null && aPct >= 50 ? "text-indigo-700" : "text-amber-700"
                              )}>
                                {a.marksObtained}
                              </span>
                            ) : a.status === "missed" ? (
                              <span className="text-xs text-red-500 font-medium">Missed</span>
                            ) : (
                              <span className="text-slate-300">—</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 min-w-28">
                            {aPct !== null ? (
                              <div className="flex items-center gap-2">
                                <ProgressBar
                                  value={aPct}
                                  max={100}
                                  color={aPct >= 75 ? "green" : aPct >= 50 ? "indigo" : "amber"}
                                  size="sm"
                                  className="w-20"
                                />
                                <span className="text-xs text-slate-500 tabular-nums">{aPct}%</span>
                              </div>
                            ) : (
                              <span className="text-xs text-slate-300 italic">
                                {["submitted", "late"].includes(a.status) ? "Awaiting eval" :
                                 a.status === "open" ? "Open" : "—"}
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 pl-3 text-xs text-slate-500 italic max-w-48 truncate">
                            {a.remarks ?? "—"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  {graded.length > 0 && (
                    <tfoot>
                      <tr className="border-t-2 border-slate-200">
                        <td colSpan={3} className="py-2 text-xs font-semibold text-slate-600">
                          Subject Total ({graded.length} graded)
                        </td>
                        <td className="py-2 text-center text-xs font-semibold text-slate-700">{max}</td>
                        <td className="py-2 text-center">
                          <span className={cn(
                            "text-sm font-bold",
                            pct >= 75 ? "text-emerald-700" : pct >= 50 ? "text-indigo-700" : "text-amber-700"
                          )}>
                            {obtained}
                          </span>
                        </td>
                        <td className="py-2 px-3">
                          <ProgressBar value={pct} max={100} color={pct >= 75 ? "green" : pct >= 50 ? "indigo" : "amber"} size="sm" className="w-20" />
                        </td>
                        <td className="py-2 pl-3">
                          <GradeBadge grade={grade} />
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </SectionCard>
          ))}
        </div>
      )}

      {/* ── PERFORMANCE TAB ── */}
      {active === "performance" && (
        <div className="space-y-6">
          {/* Alerts */}
          {weakSubjects.length > 0 && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4">
              <AlertTriangle size={18} className="text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-red-800">
                  Improvement needed in {weakSubjects.length} subject{weakSubjects.length > 1 ? "s" : ""}
                </p>
                <p className="text-xs text-red-600 mt-0.5">
                  {weakSubjects.map((s) => `${s.subj.subjectCode} (${s.pct}%)`).join(", ")} — scoring below 70%.
                </p>
              </div>
            </div>
          )}

          {/* Overall card */}
          <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-xl p-6 text-white">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm opacity-75 mb-1">Term Performance</p>
                <div className="flex items-end gap-4">
                  <span className="text-6xl font-bold">{overallPct}%</span>
                  <div className="pb-2">
                    <GradeBadge grade={overallGrade} className="bg-white/20 text-white border-white/30 text-base w-10 h-10" />
                  </div>
                </div>
                <p className="text-sm opacity-75 mt-1">{overallLabel}</p>
              </div>
              <div className="text-right space-y-2">
                <div>
                  <p className="text-xs opacity-60">CGPA</p>
                  <p className="text-2xl font-bold">{STUDENT_PROFILE.cgpa}</p>
                </div>
                <div>
                  <p className="text-xs opacity-60">Attendance</p>
                  <p className="text-2xl font-bold">{STUDENT_PROFILE.attendance}%</p>
                </div>
              </div>
            </div>
          </div>

          {/* Subject performance bars */}
          <SectionCard title="Subject-wise Performance" subtitle="Sorted by performance (lowest first)">
            <div className="space-y-4">
              {subjectData
                .sort((a, b) => (a.pct || 999) - (b.pct || 999))
                .map(({ subj, pct, grade, obtained, max, graded: gradedList }) => {
                  const isWeak   = pct > 0 && pct < 70;
                  const isStrong = pct >= 85;
                  const noData   = gradedList.length === 0;
                  return (
                    <div key={subj.id} className={cn(
                      "rounded-xl p-4 border",
                      isWeak   ? "border-red-200 bg-red-50/30" :
                      isStrong ? "border-emerald-100 bg-emerald-50/20" :
                      noData   ? "border-slate-100 bg-slate-50/50" :
                      "border-slate-200"
                    )}>
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-mono font-semibold text-indigo-600">{subj.subjectCode}</span>
                            {isWeak   && <Badge variant="danger"  size="sm">Needs Attention</Badge>}
                            {isStrong && <Badge variant="success" size="sm">Strong</Badge>}
                            {noData   && <Badge variant="neutral" size="sm">No grades yet</Badge>}
                          </div>
                          <p className="text-sm font-semibold text-slate-800 mt-0.5">{subj.subjectName}</p>
                          <p className="text-xs text-slate-400">{subj.facultyName}</p>
                        </div>
                        <div className="text-right shrink-0">
                          {!noData && (
                            <>
                              <span className="text-lg font-bold text-slate-800">{pct}%</span>
                              <div className="mt-0.5"><GradeBadge grade={grade} /></div>
                            </>
                          )}
                        </div>
                      </div>
                      {!noData ? (
                        <>
                          <ProgressBar
                            value={pct}
                            max={100}
                            color={isWeak ? "red" : isStrong ? "green" : "indigo"}
                            size="sm"
                            showLabel
                          />
                          <div className="flex justify-between mt-1.5 text-xs text-slate-500">
                            <span>Marks: {obtained}/{max} · {gradedList.length} graded</span>
                            <span>{subj.credits} credits</span>
                          </div>
                          {isWeak && (
                            <p className="mt-2 text-xs text-red-700 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                              Strategy: Revisit lecture notes, complete all pending submissions, and consult {subj.facultyName}.
                            </p>
                          )}
                        </>
                      ) : (
                        <p className="text-xs text-slate-400">{subj.credits} credits · Assessments not graded yet</p>
                      )}
                    </div>
                  );
                })}
            </div>
          </SectionCard>

          {/* Assessment type breakdown */}
          <SectionCard title="Assessment Type Averages">
            <div className="grid grid-cols-3 gap-4">
              {typeAvgs.map(({ type, pct, obtained, max, count }) => (
                <div key={type} className="text-center border border-slate-100 rounded-xl p-4 bg-slate-50">
                  <div className={cn("w-10 h-10 rounded-full mx-auto flex items-center justify-center mb-2", typeColor(type))}>
                    <BookOpen size={16} />
                  </div>
                  <p className="text-xs text-slate-500 capitalize mb-1">{type}s</p>
                  <p className="text-2xl font-bold text-slate-800">{pct}%</p>
                  <p className="text-xs text-slate-400 mt-0.5">{obtained}/{max} marks · {count} graded</p>
                  <div className="mt-3">
                    <ProgressBar
                      value={pct}
                      max={100}
                      color={pct >= 80 ? "green" : pct >= 60 ? "indigo" : pct > 0 ? "amber" : "indigo"}
                      size="sm"
                    />
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>

          {/* Missed assessments warning */}
          {STUDENT_ASSESSMENTS.filter((a) => a.status === "missed").length > 0 && (
            <SectionCard title="Missed Assessments">
              <div className="space-y-2">
                {STUDENT_ASSESSMENTS.filter((a) => a.status === "missed").map((a) => (
                  <div key={a.id} className="flex items-center justify-between text-sm bg-red-50/50 border border-red-100 rounded-lg px-4 py-2.5">
                    <div>
                      <span className="font-medium text-slate-800">{a.title}</span>
                      <span className="text-xs text-slate-400 ml-2">· {a.subjectCode} · Wk {a.weekNumber}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500">{a.maxMarks} marks</span>
                      <Badge variant="danger" size="sm">0 / {a.maxMarks}</Badge>
                    </div>
                  </div>
                ))}
                <p className="text-xs text-red-600 mt-1 px-1">
                  Missed assessments count as 0 marks. Contact your faculty if you had a valid reason.
                </p>
              </div>
            </SectionCard>
          )}
        </div>
      )}
    </div>
  );
}
