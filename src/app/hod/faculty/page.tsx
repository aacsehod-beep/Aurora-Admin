"use client";

import React, { useState } from "react";
import { PageHeader, SectionCard } from "@/components/ui/PageHeader";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Tabs } from "@/components/ui/Tabs";
import { MOCK_TERMS } from "@/lib/constants";
import {
  HOD_FACULTY,
  SUBJECT_ASSIGNMENTS,
  type FacultyMember,
} from "@/lib/mock-hod";
import { Mail, BookOpen, Users, CheckCircle2, Clock, Search } from "lucide-react";
import { cn } from "@/lib/utils";

// ─── helpers ────────────────────────────────────────────────────────────────

function completionColor(rate: number) {
  if (rate === 100) return "green";
  if (rate >= 75)   return "indigo";
  if (rate >= 50)   return "amber";
  return "red" as const;
}

function delayBadgeClass(days: number) {
  if (days >= 3)   return "text-red-700 bg-red-50 border-red-200";
  if (days >= 1.5) return "text-amber-700 bg-amber-50 border-amber-200";
  return "text-emerald-700 bg-emerald-50 border-emerald-200";
}

const STATUS_TABS = [
  { key: "all",      label: "All" },
  { key: "active",   label: "Active" },
  { key: "on-leave", label: "On Leave" },
];

// ─── Faculty Detail Card ─────────────────────────────────────────────────────

function FacultyCard({ f }: { f: FacultyMember }) {
  const assignments = SUBJECT_ASSIGNMENTS.filter((a) => a.facultyId === f.id);

  return (
    <SectionCard>
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-sm shrink-0">
            {f.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
          </div>
          <div>
            <p className="font-semibold text-slate-800">{f.name}</p>
            <p className="text-xs text-slate-500">{f.designation} · {f.qualification}</p>
          </div>
        </div>
        <span className={cn(
          "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border shrink-0",
          f.status === "active"
            ? "text-emerald-700 bg-emerald-50 border-emerald-200"
            : "text-amber-700 bg-amber-50 border-amber-200"
        )}>
          {f.status === "active" ? "Active" : "On Leave"}
        </span>
      </div>

      {/* Contact */}
      <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-4">
        <Mail size={12} />
        <span>{f.email}</span>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        {[
          { label: "Subjects",  value: f.subjectsAssigned,     icon: <BookOpen size={13} /> },
          { label: "Students",  value: f.totalStudents,         icon: <Users size={13} /> },
          { label: "Created",   value: f.assessmentsCreated,    icon: <CheckCircle2 size={13} /> },
          { label: "Graded",    value: f.assessmentsGraded,     icon: <Clock size={13} /> },
        ].map((s) => (
          <div key={s.label} className="rounded-lg bg-slate-50 px-2 py-2 text-center">
            <div className="flex items-center justify-center gap-1 text-slate-400 mb-1">{s.icon}</div>
            <p className="text-base font-bold text-slate-800">{s.value}</p>
            <p className="text-[10px] text-slate-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Completion & delay */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 w-28 shrink-0">Grading Completion</span>
          <div className="flex-1">
            <ProgressBar value={f.completionRate} max={100} color={completionColor(f.completionRate)} size="sm" />
          </div>
          <span className="text-xs font-semibold text-slate-700 w-9 text-right">{f.completionRate}%</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 w-28 shrink-0">Avg Grading Delay</span>
          <span className={cn(
            "inline-flex px-2 py-0.5 rounded-full text-xs font-medium border",
            delayBadgeClass(f.avgDelayDays)
          )}>
            {f.avgDelayDays} day{f.avgDelayDays !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {/* Subject assignments */}
      {assignments.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Assigned Subjects</p>
          <div className="space-y-1.5">
            {assignments.map((a) => (
              <div key={a.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                <div>
                  <span className="text-xs font-semibold text-slate-700">{a.subjectCode}</span>
                  <span className="text-xs text-slate-500 ml-1.5">{a.subjectName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="default" size="sm" className="capitalize">{a.type}</Badge>
                  <span className="text-xs text-slate-500">{a.enrolledCount} students</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </SectionCard>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function HodFacultyPage() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const activeTerm = MOCK_TERMS.find((t) => t.status === "active");

  const filtered = HOD_FACULTY.filter((f) => {
    const matchStatus = statusFilter === "all" || f.status === statusFilter;
    const matchSearch = search === "" ||
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.email.toLowerCase().includes(search.toLowerCase()) ||
      f.designation.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const totalStudents = HOD_FACULTY.reduce((s, f) => s + f.totalStudents, 0);
  const avgCompletion = Math.round(
    HOD_FACULTY.reduce((s, f) => s + f.completionRate, 0) / HOD_FACULTY.length
  );
  const onLeave = HOD_FACULTY.filter((f) => f.status === "on-leave").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Faculty"
        subtitle={`${activeTerm?.label} · Department of Computer Science`}
      >
        {activeTerm && <StatusBadge status={activeTerm.status} />}
      </PageHeader>

      {/* Summary stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SectionCard>
          <p className="text-xs text-slate-500 font-medium">Total Faculty</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{HOD_FACULTY.length}</p>
        </SectionCard>
        <SectionCard>
          <p className="text-xs text-slate-500 font-medium">Total Students</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{totalStudents}</p>
        </SectionCard>
        <SectionCard>
          <p className="text-xs text-slate-500 font-medium">Avg Grading Completion</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{avgCompletion}%</p>
        </SectionCard>
        <SectionCard>
          <p className="text-xs text-slate-500 font-medium">On Leave</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{onLeave}</p>
        </SectionCard>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <Tabs tabs={STATUS_TABS} active={statusFilter} onChange={setStatusFilter} />
        <div className="relative ml-auto w-56">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search faculty…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-7 pr-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
        </div>
      </div>

      {/* Faculty cards grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((f) => <FacultyCard key={f.id} f={f} />)}
        </div>
      ) : (
        <div className="py-16 text-center text-slate-400 text-sm">No faculty members match your search.</div>
      )}
    </div>
  );
}
