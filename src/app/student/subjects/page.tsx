"use client";

import { useState } from "react";
import { Mail, BookOpen, TrendingUp, TrendingDown, Minus, Award } from "lucide-react";
import { PageHeader, SectionCard } from "@/components/ui/PageHeader";
import { Tabs } from "@/components/ui/Tabs";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { GradeBadge } from "@/components/ui/GradeBadge";
import { STUDENT_SUBJECTS, STUDENT_ASSESSMENTS, STUDENT_PROFILE } from "@/lib/mock-student";
import { getLetterGrade, getPercentage } from "@/lib/utils";
import { cn } from "@/lib/utils";

// ─── Helpers ──────────────────────────────────────────────────────────────
function getInitials(name: string) {
  return name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
}

function subjectPerf(subjectId: string) {
  const graded = STUDENT_ASSESSMENTS.filter(
    (a) => a.subjectId === subjectId && a.marksObtained !== undefined
  );
  const obtained = graded.reduce((s, a) => s + (a.marksObtained ?? 0), 0);
  const max = graded.reduce((s, a) => s + a.maxMarks, 0);
  const pct = max > 0 ? getPercentage(obtained, max) : 0;
  const { grade } = getLetterGrade(pct);
  return { obtained, max, pct, grade, graded: graded.length };
}

const TYPE_COLOR: Record<string, string> = {
  theory:  "default",
  lab:     "info",
  project: "purple",
};

const TABS = [
  { key: "subjects",    label: "My Subjects" },
  { key: "performance", label: "Academic Performance" },
];

// ─── Component ────────────────────────────────────────────────────────────
export default function StudentSubjectsPage() {
  const [active, setActive] = useState("subjects");

  const totalCredits = STUDENT_SUBJECTS.reduce((s, sub) => s + sub.credits, 0);
  const subjectPerfs = STUDENT_SUBJECTS.map((s) => ({ ...s, perf: subjectPerf(s.id) }));
  const weakSubjects = subjectPerfs.filter((s) => s.perf.pct > 0 && s.perf.pct < 70);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Subjects"
        subtitle={`${STUDENT_PROFILE.program} · Semester ${STUDENT_PROFILE.semester} · ${totalCredits} Total Credits`}
      />

      <Tabs tabs={TABS} active={active} onChange={setActive} />

      {/* ── My Subjects Tab ── */}
      {active === "subjects" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {STUDENT_SUBJECTS.map((subj) => {
            const perf = subjectPerf(subj.id);
            return (
              <div
                key={subj.id}
                className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition-shadow"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-semibold text-indigo-600">{subj.subjectCode}</span>
                      <Badge variant={TYPE_COLOR[subj.type] as "default" | "info" | "purple"} size="sm">
                        {subj.type.charAt(0).toUpperCase() + subj.type.slice(1)}
                      </Badge>
                    </div>
                    <h3 className="font-semibold text-slate-800 mt-1">{subj.subjectName}</h3>
                  </div>
                  {perf.graded > 0 && (
                    <GradeBadge grade={perf.grade} />
                  )}
                </div>

                {/* Stats grid */}
                <div className="grid grid-cols-3 gap-2 text-xs bg-slate-50 rounded-lg p-3 mb-4">
                  <div className="text-center">
                    <p className="text-slate-500">Credits</p>
                    <p className="font-bold text-slate-800 text-base">{subj.credits}</p>
                  </div>
                  <div className="text-center border-x border-slate-200">
                    <p className="text-slate-500">Assessments</p>
                    <p className="font-bold text-slate-800 text-base">
                      {subj.completedAssessments}
                      <span className="text-slate-400 font-normal">/{subj.totalAssessments}</span>
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-slate-500">Semester</p>
                    <p className="font-bold text-slate-800 text-base">{subj.semester}</p>
                  </div>
                </div>

                {/* Assessment progress */}
                <div className="mb-4">
                  <div className="flex justify-between text-xs text-slate-500 mb-1.5">
                    <span>Assessment progress</span>
                    <span>{subj.completedAssessments}/{subj.totalAssessments} done</span>
                  </div>
                  <ProgressBar
                    value={subj.completedAssessments}
                    max={subj.totalAssessments}
                    color={subj.completedAssessments === subj.totalAssessments ? "green" : "indigo"}
                    size="sm"
                  />
                </div>

                {/* Faculty */}
                <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold shrink-0">
                    {getInitials(subj.facultyName)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-700 truncate">{subj.facultyName}</p>
                    <a
                      href={`mailto:${subj.facultyEmail}`}
                      className="flex items-center gap-1 text-xs text-indigo-500 hover:text-indigo-700 truncate"
                    >
                      <Mail size={10} />
                      {subj.facultyEmail}
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Performance Tab ── */}
      {active === "performance" && (
        <div className="space-y-6">
          {/* Alerts */}
          {weakSubjects.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <p className="text-sm font-semibold text-red-800 mb-1">
                {weakSubjects.length} subject{weakSubjects.length > 1 ? "s" : ""} need attention
              </p>
              <p className="text-xs text-red-600">
                You are scoring below 70% in: {weakSubjects.map((s) => s.subjectCode).join(", ")}. Focus on improvement.
              </p>
            </div>
          )}

          {/* Overall CGPA card */}
          <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-xl p-6 text-white">
            <p className="text-sm opacity-80 mb-1">Current CGPA</p>
            <div className="flex items-end gap-4">
              <p className="text-5xl font-bold">{STUDENT_PROFILE.cgpa}</p>
              <div className="pb-1">
                <p className="text-sm opacity-90">B.Tech CSE · Sem {STUDENT_PROFILE.semester}</p>
                <div className="flex items-center gap-1 text-xs opacity-75 mt-0.5">
                  <TrendingUp size={12} />
                  +0.2 vs last semester
                </div>
              </div>
            </div>
          </div>

          {/* Per-subject performance */}
          <div className="grid grid-cols-1 gap-4">
            {subjectPerfs
              .sort((a, b) => a.perf.pct - b.perf.pct)
              .map(({ id, subjectCode, subjectName, type, credits, perf }) => {
                const isWeak = perf.pct > 0 && perf.pct < 70;
                const isStrong = perf.pct >= 85;
                return (
                  <div
                    key={id}
                    className={cn(
                      "bg-white border rounded-xl p-5",
                      isWeak ? "border-red-300 bg-red-50/30" :
                      isStrong ? "border-emerald-200" : "border-slate-200"
                    )}
                  >
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-mono font-semibold text-indigo-600">{subjectCode}</span>
                          <Badge variant={TYPE_COLOR[type] as "default" | "info" | "purple"} size="sm">
                            {type}
                          </Badge>
                          {isWeak && <Badge variant="danger" size="sm">Needs Attention</Badge>}
                          {isStrong && <Badge variant="success" size="sm">Strong</Badge>}
                        </div>
                        <p className="text-sm font-semibold text-slate-800 mt-0.5">{subjectName}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {perf.graded > 0 ? (
                          <>
                            <span className="text-sm font-bold text-slate-700">{perf.pct}%</span>
                            <GradeBadge grade={perf.grade} />
                          </>
                        ) : (
                          <span className="text-xs text-slate-400">No marks yet</span>
                        )}
                      </div>
                    </div>

                    {perf.graded > 0 ? (
                      <>
                        <ProgressBar
                          value={perf.pct}
                          max={100}
                          color={isWeak ? "red" : isStrong ? "green" : "indigo"}
                          size="sm"
                          showLabel
                        />
                        <div className="flex items-center justify-between mt-2 text-xs text-slate-500">
                          <span>Marks: {perf.obtained}/{perf.max}</span>
                          <span>{perf.graded} assessment{perf.graded > 1 ? "s" : ""} graded</span>
                        </div>
                        {isWeak && (
                          <div className="mt-3 text-xs text-red-700 bg-red-50 rounded-lg px-3 py-2 border border-red-100">
                            Tip: Review past assessments and consult your faculty for targeted improvement.
                          </div>
                        )}
                      </>
                    ) : (
                      <p className="text-xs text-slate-400 mt-1">
                        {credits} credit{credits > 1 ? "s" : ""} · No assessments graded yet
                      </p>
                    )}
                  </div>
                );
              })}
          </div>

          {/* Assessment type breakdown */}
          <SectionCard title="Assessment Type Averages">
            <div className="grid grid-cols-3 gap-4">
              {(["quiz", "assignment", "lab"] as const).map((type) => {
                const items = STUDENT_ASSESSMENTS.filter(
                  (a) => a.type === type && a.marksObtained !== undefined
                );
                const obtained = items.reduce((s, a) => s + (a.marksObtained ?? 0), 0);
                const max = items.reduce((s, a) => s + a.maxMarks, 0);
                const pct = max > 0 ? getPercentage(obtained, max) : 0;
                return (
                  <div key={type} className="text-center p-4 border border-slate-100 rounded-xl bg-slate-50">
                    <BookOpen size={16} className="mx-auto text-slate-400 mb-2" />
                    <p className="text-xs text-slate-500 capitalize mb-1">{type}</p>
                    <p className="text-2xl font-bold text-slate-800">{pct}%</p>
                    <p className="text-xs text-slate-400 mt-0.5">{obtained}/{max} marks</p>
                    <div className="mt-2">
                      <ProgressBar
                        value={pct}
                        max={100}
                        color={pct >= 80 ? "green" : pct >= 60 ? "indigo" : "red"}
                        size="sm"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </SectionCard>
        </div>
      )}
    </div>
  );
}
