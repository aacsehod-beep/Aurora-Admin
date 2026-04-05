"use client";

import { BookMarked, ClipboardCheck, Upload, Users, PenLine, Clock, CheckCircle2, AlertCircle, ChevronRight, CalendarClock } from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import { PageHeader, SectionCard } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import {
  MY_SUBJECTS,
  MY_SECTIONS,
  FACULTY_ASSESSMENTS,
  FACULTY_SUBMISSIONS,
  CURRENT_WEEK,
} from "@/lib/mock-faculty";
import Link from "next/link";

export default function FacultyDashboard() {
  // ── Derived stats ─────────────────────────────────────────────────────────
  const totalStudents = MY_SECTIONS.reduce((s, sec) => s + sec.enrolled, 0);
  const pendingApprovals = FACULTY_ASSESSMENTS.filter((a) => a.status === "pending_approval").length;
  const toEvaluate = FACULTY_ASSESSMENTS.filter((a) => a.status === "approved");
  const evaluatedCount = FACULTY_ASSESSMENTS.filter((a) => a.status === "evaluated" || a.status === "published").length;
  const draftCount = FACULTY_ASSESSMENTS.filter((a) => a.status === "draft").length;

  const ungraded = FACULTY_SUBMISSIONS.filter(
    (s) => (s.status === "submitted" || s.status === "late") && s.marksObtained === null
  );

  const currentWeekAssessments = FACULTY_ASSESSMENTS.filter((a) => a.weekNumber === CURRENT_WEEK);
  const upcomingAssessments = FACULTY_ASSESSMENTS.filter(
    (a) => a.weekNumber > CURRENT_WEEK && a.status !== "draft"
  ).slice(0, 3);

  // ── Activity feed ─────────────────────────────────────────────────────────
  const recentActivity = [
    ...FACULTY_SUBMISSIONS
      .filter((s) => s.submittedAt)
      .sort((a, b) => (b.submittedAt ?? "").localeCompare(a.submittedAt ?? ""))
      .slice(0, 5)
      .map((s) => ({
        id: s.id,
        text: `${s.studentName} submitted "${s.assessmentTitle}"`,
        sub: s.sectionName + " · " + s.subjectCode,
        time: s.submittedAt?.split(" ")[0] ?? "",
        isLate: s.isLate,
      })),
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Faculty Portal" subtitle="Dr. Anita Sharma · CS Department" />

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="My Subjects"
          value={MY_SUBJECTS.length}
          icon={<BookMarked className="w-5 h-5" />}
        />
        <StatCard
          label="Total Students"
          value={totalStudents}
          icon={<Users className="w-5 h-5" />}
        />
        <StatCard
          label="Pending Approval"
          value={pendingApprovals}
          icon={<Clock className="w-5 h-5" />}
          change={pendingApprovals > 0 ? "Awaiting HOD review" : "All clear"}
          trend={pendingApprovals > 0 ? "down" : "up"}
        />
        <StatCard
          label="To Evaluate"
          value={toEvaluate.length}
          icon={<PenLine className="w-5 h-5" />}
          change={ungraded.length > 0 ? `${ungraded.length} submissions pending` : "Up to date"}
          trend={ungraded.length > 0 ? "down" : "up"}
        />
      </div>

      {/* ── Alert banners ── */}
      {toEvaluate.length > 0 && (
        <div className="flex items-center justify-between bg-indigo-50 border border-indigo-200 rounded-xl px-4 py-3">
          <div className="flex items-center gap-2 text-sm text-indigo-800">
            <AlertCircle size={16} className="text-indigo-500 shrink-0" />
            <span><strong>{toEvaluate.length}</strong> assessment(s) are approved and ready for mark entry.</span>
          </div>
          <Link href="/faculty/evaluation" className="text-xs font-medium text-indigo-700 hover:text-indigo-900 flex items-center gap-1">
            Go to Evaluation <ChevronRight size={13} />
          </Link>
        </div>
      )}
      {pendingApprovals > 0 && (
        <div className="flex items-center justify-between bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          <div className="flex items-center gap-2 text-sm text-amber-800">
            <Clock size={16} className="text-amber-500 shrink-0" />
            <span><strong>{pendingApprovals}</strong> assessment(s) submitted for HOD approval — awaiting review.</span>
          </div>
          <Link href="/faculty/assessments" className="text-xs font-medium text-amber-700 hover:text-amber-900 flex items-center gap-1">
            View <ChevronRight size={13} />
          </Link>
        </div>
      )}

      {/* ── Main content ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left col: subjects + week overview */}
        <div className="lg:col-span-2 space-y-6">

          {/* My Subjects */}
          <SectionCard
            title="My Subjects"
            subtitle={`Week ${CURRENT_WEEK} of 10`}
            action={
              <Link href="/faculty/subjects" className="text-xs text-indigo-600 hover:underline">View all</Link>
            }
          >
            <div className="space-y-3">
              {MY_SUBJECTS.map((subj) => {
                const sections = subj.sectionIds.length;
                return (
                  <div key={subj.id} className="flex items-center justify-between border border-slate-100 rounded-xl p-3 hover:bg-slate-50 transition-colors">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-800">{subj.subjectCode}</span>
                        <Badge variant={subj.type === "lab" ? "info" : "default"} size="sm">{subj.type}</Badge>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{subj.subjectName}</div>
                    </div>
                    <div className="text-right text-xs text-slate-500 space-y-0.5">
                      <div>{sections} section{sections > 1 ? "s" : ""} · {subj.totalStudents} students</div>
                      <div className="text-indigo-600 font-medium">{subj.credits} credits</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </SectionCard>

          {/* Current week assessments */}
          <SectionCard
            title={`Week ${CURRENT_WEEK} — Current Week`}
            subtitle="Assessments due or scheduled this week"
            action={
              <Link href="/faculty/assessments" className="text-xs text-indigo-600 hover:underline">All assessments</Link>
            }
          >
            {currentWeekAssessments.length === 0 ? (
              <div className="text-center py-8">
                <CalendarClock size={32} className="mx-auto text-slate-200 mb-2" />
                <p className="text-sm text-slate-400">No assessments for this week.</p>
                <Link href="/faculty/assessments" className="text-xs text-indigo-600 mt-1 inline-block hover:underline">Create one →</Link>
              </div>
            ) : (
              <div className="space-y-3">
                {currentWeekAssessments.map((a) => {
                  const submitted = a.submissionsReceived;
                  const total = a.totalStudents;
                  return (
                    <div key={a.id} className="border border-slate-100 rounded-xl p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-slate-800">{a.title}</span>
                            {a.status === "draft" && <Badge variant="neutral" size="sm">Draft</Badge>}
                            {a.status === "pending_approval" && <Badge variant="warning" size="sm" dot>Pending</Badge>}
                            {a.status === "approved" && <Badge variant="info" size="sm" dot>Approved</Badge>}
                            {a.status === "evaluated" && <Badge variant="purple" size="sm" dot>Evaluated</Badge>}
                            {a.status === "published" && <Badge variant="success" size="sm" dot>Published</Badge>}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {a.subjectCode} · {a.type} · {a.maxMarks} marks · Due {a.dueDate}
                          </div>
                        </div>
                        <div className="text-right shrink-0 text-xs text-slate-500">
                          <div className="font-medium">{submitted}/{total}</div>
                          <div>submitted</div>
                        </div>
                      </div>
                      <div className="mt-2">
                        <ProgressBar value={submitted} max={total || 1} color="indigo" size="sm" />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </SectionCard>
        </div>

        {/* Right col: assessment overview + activity */}
        <div className="space-y-6">

          {/* Assessment overview */}
          <SectionCard title="Assessment Overview">
            <div className="space-y-3">
              {[
                { label: "Draft",         value: draftCount, color: "bg-slate-200", text: "text-slate-600" },
                { label: "Pending",       value: pendingApprovals, color: "bg-amber-400", text: "text-amber-700" },
                { label: "Approved",      value: toEvaluate.length, color: "bg-blue-400", text: "text-blue-700" },
                { label: "Evaluated",     value: evaluatedCount, color: "bg-emerald-400", text: "text-emerald-700" },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <div className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                    {item.label}
                  </div>
                  <span className={`text-sm font-semibold ${item.text}`}>{item.value}</span>
                </div>
              ))}
              <div className="border-t border-slate-100 pt-2 flex justify-between text-sm font-medium">
                <span className="text-slate-700">Total</span>
                <span>{FACULTY_ASSESSMENTS.length}</span>
              </div>
            </div>
          </SectionCard>

          {/* Submission summary */}
          <SectionCard
            title="Submissions"
            action={<Link href="/faculty/submissions" className="text-xs text-indigo-600 hover:underline">Manage</Link>}
          >
            <div className="space-y-2">
              {[
                { label: "Submitted",  value: FACULTY_SUBMISSIONS.filter((s) => s.status === "submitted").length, color: "bg-indigo-400" },
                { label: "Late",       value: FACULTY_SUBMISSIONS.filter((s) => s.status === "late").length, color: "bg-amber-400" },
                { label: "Evaluated",  value: FACULTY_SUBMISSIONS.filter((s) => s.status === "evaluated").length, color: "bg-purple-400" },
                { label: "Published",  value: FACULTY_SUBMISSIONS.filter((s) => s.status === "published").length, color: "bg-emerald-400" },
                { label: "Missing",    value: FACULTY_SUBMISSIONS.filter((s) => s.status === "missing").length, color: "bg-red-400" },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2">
                  <div className={`flex-1 flex items-center justify-between text-xs`}>
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <div className={`w-2 h-2 rounded-full ${item.color}`} />
                      {item.label}
                    </span>
                    <span className="font-medium text-slate-700">{item.value}</span>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>

          {/* Recent activity */}
          <SectionCard title="Recent Submissions">
            {recentActivity.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-4">No recent activity.</p>
            ) : (
              <div className="space-y-3">
                {recentActivity.map((act) => (
                  <div key={act.id} className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0 mt-1.5" />
                    <div>
                      <p className="text-xs text-slate-700">{act.text}</p>
                      <p className="text-xs text-slate-400">{act.sub} · {act.time}</p>
                      {act.isLate && <Badge variant="warning" size="sm" className="mt-0.5">Late</Badge>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          {/* Quick links */}
          <SectionCard title="Quick Links">
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "New Assessment", href: "/faculty/assessments", icon: <ClipboardCheck size={14} /> },
                { label: "Evaluations",    href: "/faculty/evaluation",  icon: <PenLine size={14} /> },
                { label: "Submissions",    href: "/faculty/submissions", icon: <Upload size={14} /> },
                { label: "Gradebook",      href: "/faculty/gradebook",   icon: <CheckCircle2 size={14} /> },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 transition-colors"
                >
                  {link.icon}
                  {link.label}
                </Link>
              ))}
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
