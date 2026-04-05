"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  Bell, Upload, Award, TrendingUp, Calendar, AlertCircle,
  ChevronRight, BookMarked, ClipboardCheck, Clock, CheckCircle2,
} from "lucide-react";
import { PageHeader, SectionCard } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar, WeekProgress } from "@/components/ui/ProgressBar";
import { GradeBadge } from "@/components/ui/GradeBadge";
import { Button } from "@/components/ui/Button";
import {
  STUDENT_PROFILE,
  STUDENT_ASSESSMENTS,
  STUDENT_SUBJECTS,
  STUDENT_NOTIFICATIONS,
  OPEN_ASSESSMENTS,
  UNREAD_NOTIFICATIONS,
  CURRENT_STUDENT_WEEK,
} from "@/lib/mock-student";
import { getLetterGrade, getPercentage, getInitials } from "@/lib/utils";
import { cn } from "@/lib/utils";

// ─── Helpers ──────────────────────────────────────────────────────────────
function statusPill(status: string) {
  if (status === "open")       return <Badge variant="warning" size="sm">Open</Badge>;
  if (status === "submitted")  return <Badge variant="info"    size="sm">Submitted</Badge>;
  if (status === "evaluated")  return <Badge variant="purple"  size="sm">Evaluated</Badge>;
  if (status === "published")  return <Badge variant="success" size="sm">Published</Badge>;
  if (status === "missed")     return <Badge variant="danger"  size="sm">Missed</Badge>;
  if (status === "late")       return <Badge variant="warning" size="sm">Late</Badge>;
  return <Badge size="sm">{status}</Badge>;
}

// ─── Computed ─────────────────────────────────────────────────────────────
const submittedCount   = STUDENT_ASSESSMENTS.filter((a) => a.status === "submitted").length;
const evaluatedCount   = STUDENT_ASSESSMENTS.filter((a) => a.status === "evaluated").length;
const publishedResults = STUDENT_ASSESSMENTS
  .filter((a) => a.status === "published" && a.marksObtained !== undefined)
  .sort((a, b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime())
  .slice(0, 3);

// Overall grade from graded assessments
const gradedAll = STUDENT_ASSESSMENTS.filter((a) => a.marksObtained !== undefined);
const totalObtained = gradedAll.reduce((s, a) => s + (a.marksObtained ?? 0), 0);
const totalMax      = gradedAll.reduce((s, a) => s + a.maxMarks, 0);
const overallPct    = totalMax > 0 ? getPercentage(totalObtained, totalMax) : 0;
const { grade: overallGrade } = getLetterGrade(overallPct);

// ─── Component ────────────────────────────────────────────────────────────
export default function StudentDashboard() {
  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <PageHeader
        title={`Welcome, ${STUDENT_PROFILE.name.split(" ")[0]}!`}
        subtitle={`${STUDENT_PROFILE.enrollmentNo} · ${STUDENT_PROFILE.program}, ${STUDENT_PROFILE.section} · Semester ${STUDENT_PROFILE.semester}`}
      />

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Open for Submission"
          value={OPEN_ASSESSMENTS.length}
          icon={<Upload size={18} />}
          change="Need your attention"
          trend="down"
        />
        <StatCard
          label="Awaiting Results"
          value={submittedCount + evaluatedCount}
          icon={<Clock size={18} />}
          change={`${submittedCount} submitted · ${evaluatedCount} evaluated`}
        />
        <StatCard
          label="CGPA"
          value={STUDENT_PROFILE.cgpa}
          icon={<Award size={18} />}
          change="Cumulative grade point"
          trend="up"
        />
        <StatCard
          label="Unread Notifications"
          value={UNREAD_NOTIFICATIONS}
          icon={<Bell size={18} />}
          change="New updates"
        />
      </div>

      {/* ── Alert banner ── */}
      {OPEN_ASSESSMENTS.length > 0 && (
        <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          <AlertCircle size={18} className="text-amber-600 shrink-0" />
          <p className="text-sm text-amber-800 flex-1">
            <span className="font-semibold">{OPEN_ASSESSMENTS.length} assessments</span> are currently open for submission.
          </p>
          <Link href="/student/submissions">
            <Button variant="outline" size="sm">View Submissions <ChevronRight size={12} /></Button>
          </Link>
        </div>
      )}

      {/* ── Main 3-column grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Term progress + Quick actions */}
        <div className="space-y-4">
          <SectionCard title="Term Progress">
            <WeekProgress currentWeek={CURRENT_STUDENT_WEEK} totalWeeks={10} />
            <div className="mt-4 grid grid-cols-2 gap-2 text-center">
              <div className="bg-indigo-50 rounded-lg p-3">
                <p className="text-xl font-bold text-indigo-700">{CURRENT_STUDENT_WEEK}</p>
                <p className="text-xs text-slate-500">Current Week</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <p className="text-xl font-bold text-slate-700">10</p>
                <p className="text-xs text-slate-500">Total Weeks</p>
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Quick Links">
            <div className="space-y-1.5">
              {[
                { label: "My Subjects",   href: "/student/subjects",      icon: <BookMarked  size={15} />, color: "text-indigo-600 bg-indigo-50" },
                { label: "Assessments",   href: "/student/assessments",   icon: <ClipboardCheck size={15} />, color: "text-blue-600 bg-blue-50" },
                { label: "Submissions",   href: "/student/submissions",   icon: <Upload     size={15} />, color: "text-amber-600 bg-amber-50" },
                { label: "Grades",        href: "/student/grades",        icon: <Award      size={15} />, color: "text-emerald-600 bg-emerald-50" },
                { label: "Notifications", href: "/student/notifications", icon: <Bell       size={15} />, color: "text-purple-600 bg-purple-50" },
              ].map((link) => (
                <Link key={link.href} href={link.href}>
                  <div className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer">
                    <span className={cn("w-7 h-7 rounded-md flex items-center justify-center", link.color)}>
                      {link.icon}
                    </span>
                    <span className="text-sm font-medium text-slate-700">{link.label}</span>
                    <ChevronRight size={14} className="text-slate-300 ml-auto" />
                  </div>
                </Link>
              ))}
            </div>
          </SectionCard>
        </div>

        {/* Open Assessments */}
        <SectionCard
          title="Open for Submission"
          action={
            <Link href="/student/submissions">
              <Button variant="ghost" size="sm">View all <ChevronRight size={12} /></Button>
            </Link>
          }
        >
          {OPEN_ASSESSMENTS.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle2 size={32} className="mx-auto text-emerald-300 mb-2" />
              <p className="text-sm text-slate-400">All submissions up to date!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {OPEN_ASSESSMENTS.map((a) => (
                <div key={a.id} className="border border-amber-200 bg-amber-50/40 rounded-xl p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{a.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="neutral" size="sm">{a.subjectCode}</Badge>
                        <span className="text-xs text-slate-500 capitalize">{a.type}</span>
                        <span className="text-xs text-slate-500">·</span>
                        <span className="text-xs text-slate-500">{a.maxMarks} marks</span>
                      </div>
                    </div>
                    {statusPill(a.status)}
                  </div>
                  <div className="flex items-center gap-1.5 mt-2">
                    <Clock size={11} className="text-amber-600" />
                    <p className="text-xs text-amber-700">Due: {a.dueDate}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        {/* Recent Results */}
        <SectionCard
          title="Recent Results"
          action={
            <Link href="/student/grades">
              <Button variant="ghost" size="sm">Gradebook <ChevronRight size={12} /></Button>
            </Link>
          }
        >
          {/* Overall mini-summary */}
          <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200 rounded-xl p-3 mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 mb-0.5">Overall Performance</p>
              <p className="text-2xl font-bold text-indigo-700">{overallPct}%</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500 mb-0.5">Grade</p>
              <GradeBadge grade={overallGrade} />
            </div>
          </div>

          {publishedResults.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-4">No results published yet.</p>
          ) : (
            <div className="space-y-3">
              {publishedResults.map((a) => {
                const pct = getPercentage(a.marksObtained!, a.maxMarks);
                const { grade } = getLetterGrade(pct);
                return (
                  <div key={a.id} className="p-3 border border-slate-200 rounded-xl">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <p className="text-sm font-medium text-slate-900">{a.title}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Badge variant="neutral" size="sm">{a.subjectCode}</Badge>
                          <span className="text-xs text-slate-500">Wk {a.weekNumber}</span>
                        </div>
                      </div>
                      <GradeBadge grade={grade} />
                    </div>
                    <div className="flex items-center gap-2">
                      <ProgressBar
                        value={a.marksObtained!}
                        max={a.maxMarks}
                        color={pct >= 80 ? "green" : pct >= 60 ? "indigo" : "red"}
                        size="sm"
                        className="flex-1"
                      />
                      <span className="text-xs font-semibold text-slate-700 shrink-0">
                        {a.marksObtained}/{a.maxMarks}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Subject CGPA strip */}
          <div className="mt-4 pt-3 border-t border-slate-100">
            <p className="text-xs font-medium text-slate-500 mb-2.5">Subjects at a Glance</p>
            <div className="space-y-2">
              {STUDENT_SUBJECTS.map((subj) => {
                const graded = STUDENT_ASSESSMENTS.filter(
                  (a) => a.subjectId === subj.id && a.marksObtained !== undefined
                );
                if (graded.length === 0) return null;
                const obtained = graded.reduce((s, a) => s + (a.marksObtained ?? 0), 0);
                const max      = graded.reduce((s, a) => s + a.maxMarks, 0);
                const pct      = getPercentage(obtained, max);
                return (
                  <div key={subj.id} className="flex items-center gap-2">
                    <p className="text-xs text-slate-500 w-12 shrink-0">{subj.subjectCode.replace(/^CS/, "")}</p>
                    <ProgressBar
                      value={pct}
                      max={100}
                      color={pct >= 80 ? "green" : pct >= 70 ? "indigo" : "red"}
                      size="sm"
                      className="flex-1"
                    />
                    <p className="text-xs font-semibold text-slate-700 w-9 text-right shrink-0">{pct}%</p>
                  </div>
                );
              })}
            </div>
          </div>
        </SectionCard>
      </div>

      {/* ── Recent Notifications ── */}
      <SectionCard
        title="Recent Notifications"
        action={
          <Link href="/student/notifications">
            <Button variant="ghost" size="sm">All notifications <ChevronRight size={12} /></Button>
          </Link>
        }
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {STUDENT_NOTIFICATIONS.slice(0, 4).map((n) => (
            <div
              key={n.id}
              className={cn(
                "border rounded-xl p-3 flex items-start gap-3",
                n.isRead ? "bg-slate-50 border-slate-200" : "bg-indigo-50/40 border-indigo-200"
              )}
            >
              <div className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                n.type === "marks_published" ? "bg-emerald-100" :
                n.type === "deadline"        ? "bg-amber-100" :
                "bg-indigo-100"
              )}>
                {n.type === "marks_published" ? <Award size={14} className="text-emerald-600" /> :
                 n.type === "deadline"         ? <Clock size={14} className="text-amber-600" /> :
                 <Bell size={14} className="text-indigo-600" />}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900">{n.title}</p>
                <p className="text-xs text-slate-500 mt-0.5 truncate">{n.message}</p>
                <Badge variant="neutral" size="sm" className="mt-1">{n.subjectCode}</Badge>
              </div>
              {!n.isRead && <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0 mt-1" />}
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
