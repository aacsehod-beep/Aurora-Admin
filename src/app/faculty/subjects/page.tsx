"use client";

import { useState } from "react";
import { Users, BookMarked, Mail, Eye } from "lucide-react";
import { SectionCard } from "@/components/ui/PageHeader";
import { Tabs } from "@/components/ui/Tabs";
import { Badge } from "@/components/ui/Badge";
import { Dialog } from "@/components/ui/Dialog";
import { MY_SUBJECTS, MY_SECTIONS } from "@/lib/mock-faculty";

const TABS = [
  { key: "subjects",  label: "My Subjects" },
  { key: "students",  label: "Students" },
];

export default function FacultySubjectsPage() {
  const [activeTab, setActiveTab]   = useState("subjects");
  const [sectionFilter, setSectionFilter] = useState("all");
  const [studentsDialog, setStudentsDialog] = useState<{ open: boolean; sectionId: string | null }>({ open: false, sectionId: null });

  const typeBadge = (type: string) => {
    const map: Record<string, "info" | "success" | "purple" | "warning"> = {
      theory: "info", lab: "success", project: "purple", elective: "warning",
    };
    return map[type] ?? "neutral";
  };

  const selectedSection = MY_SECTIONS.find((s) => s.id === studentsDialog.sectionId) ?? null;

  const visibleSections =
    sectionFilter === "all" ? MY_SECTIONS : MY_SECTIONS.filter((s) => s.id === sectionFilter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">My Subjects & Sections</h1>
        <p className="text-sm text-slate-500 mt-0.5">Dr. Anita Sharma · CS Department · Semester 3, AY 2025-26</p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-2xl font-bold text-slate-800">{MY_SUBJECTS.length}</div>
          <div className="text-xs text-slate-500 mt-0.5">Subjects Assigned</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-2xl font-bold text-slate-800">
            {MY_SECTIONS.reduce((s, sec) => s + sec.enrolled, 0)}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">Total Students</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-2xl font-bold text-slate-800">
            {MY_SUBJECTS.reduce((s, sub) => s + sub.assessmentsPublished, 0)}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">Published Assessments</div>
        </div>
      </div>

      <Tabs tabs={TABS} active={activeTab} onChange={setActiveTab} />

      {/* ─── Subjects Tab ────────────────────────────────────── */}
      {activeTab === "subjects" && (
        <div className="space-y-4">
          {MY_SUBJECTS.map((sub) => {
            const sections = MY_SECTIONS.filter((s) => sub.sectionIds.includes(s.id));
            return (
              <SectionCard key={sub.id}>
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  {/* Subject info */}
                  <div className="flex gap-4">
                    <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-50 shrink-0">
                      <BookMarked size={20} className="text-indigo-600" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-slate-800">{sub.subjectName}</h3>
                        <Badge variant={typeBadge(sub.type)} size="sm" className="capitalize">{sub.type}</Badge>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{sub.subjectCode} · {sub.credits} Credits · Semester {sub.semester}</div>
                      <div className="flex gap-3 mt-2 text-xs text-slate-600">
                        <span className="flex items-center gap-1"><Users size={11} />{sub.totalStudents} Students</span>
                        <span>{sub.assessmentsCreated} Assessments</span>
                        <span className="text-emerald-600">{sub.assessmentsPublished} Published</span>
                      </div>
                    </div>
                  </div>

                  {/* Sections */}
                  <div className="flex flex-wrap gap-2">
                    {sections.map((sec) => (
                      <button
                        key={sec.id}
                        onClick={() => setStudentsDialog({ open: true, sectionId: sec.id })}
                        className="flex items-center gap-1.5 text-xs bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-slate-700 hover:text-indigo-700 rounded-lg px-3 py-2 transition-colors"
                      >
                        <Eye size={11} />
                        <span>Section {sec.name}</span>
                        <span className="text-slate-400 ml-1">{sec.enrolled} students</span>
                      </button>
                    ))}
                  </div>
                </div>
              </SectionCard>
            );
          })}
        </div>
      )}

      {/* ─── Students Tab ────────────────────────────────────── */}
      {activeTab === "students" && (
        <>
          {/* Section filter */}
          <div className="flex gap-3">
            <select
              className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200"
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
            >
              <option value="all">All Sections</option>
              {MY_SECTIONS.map((s) => (
                <option key={s.id} value={s.id}>Section {s.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-4">
            {visibleSections.map((sec) => (
              <SectionCard
                key={sec.id}
                title={`Section ${sec.name} — ${sec.program}`}
                subtitle={`Year ${sec.year} · Semester ${sec.semester} · ${sec.enrolled} students`}
              >
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-100">
                        <th className="text-left font-medium text-slate-500 pb-2 pr-4">#</th>
                        <th className="text-left font-medium text-slate-500 pb-2 pr-4">Student</th>
                        <th className="text-left font-medium text-slate-500 pb-2 px-2">Enrolment No.</th>
                        <th className="text-left font-medium text-slate-500 pb-2 pl-2">Email</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {sec.students.map((std, i) => (
                        <tr key={std.id} className="hover:bg-slate-50 transition-colors">
                          <td className="py-2.5 pr-4 text-slate-400 text-xs">{i + 1}</td>
                          <td className="py-2.5 pr-4">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-semibold shrink-0">
                                {std.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                              </div>
                              <span className="font-medium text-slate-800">{std.name}</span>
                            </div>
                          </td>
                          <td className="py-2.5 px-2 text-slate-600">{std.enrollmentNo}</td>
                          <td className="py-2.5 pl-2">
                            <a href={`mailto:${std.email}`} className="flex items-center gap-1 text-slate-500 hover:text-indigo-600 text-xs">
                              <Mail size={11} />
                              {std.email}
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </SectionCard>
            ))}
          </div>
        </>
      )}

      {/* Student list dialog (from subjects tab) */}
      <Dialog
        open={studentsDialog.open}
        onClose={() => setStudentsDialog({ open: false, sectionId: null })}
        title={selectedSection ? `Section ${selectedSection.name} — Students` : "Students"}
        subtitle={selectedSection ? `${selectedSection.program} · Year ${selectedSection.year} · ${selectedSection.enrolled} students` : ""}
        size="md"
      >
        {selectedSection && (
          <div className="space-y-2">
            {selectedSection.students.map((std, i) => (
              <div key={std.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50">
                <span className="text-xs text-slate-400 w-5 shrink-0">{i + 1}</span>
                <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-semibold shrink-0">
                  {std.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-slate-800">{std.name}</div>
                  <div className="text-xs text-slate-400">{std.enrollmentNo} · {std.email}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Dialog>
    </div>
  );
}
