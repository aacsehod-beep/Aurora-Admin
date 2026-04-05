"use client";

import { useState } from "react";
import { Search, UserCheck, Layers, AlertCircle, CheckCircle2 } from "lucide-react";
import { SectionCard } from "@/components/ui/PageHeader";
import { Tabs } from "@/components/ui/Tabs";
import { Badge } from "@/components/ui/Badge";
import { Dialog } from "@/components/ui/Dialog";
import { Select, FormRow, FormSection } from "@/components/ui/Form";
import { HOD_FACULTY, SUBJECT_ASSIGNMENTS, HOD_SECTIONS } from "@/lib/mock-hod";

const TABS = [
  { key: "faculty-assign", label: "Faculty Assignment" },
  { key: "section-assign", label: "Section Assignment" },
];

type SA = typeof SUBJECT_ASSIGNMENTS[0];

export default function HodSubjectsPage() {
  const [activeTab, setActiveTab] = useState("faculty-assign");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  // Faculty assignment dialog
  const [assignFacultyOpen, setAssignFacultyOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<SA | null>(null);
  const [newFacultyId, setNewFacultyId] = useState("");

  // Section assignment dialog
  const [assignSectionOpen, setAssignSectionOpen] = useState(false);
  const [selectedSections, setSelectedSections] = useState<string[]>([]);

  // Local state (mock mutations)
  const [assignments, setAssignments] = useState(SUBJECT_ASSIGNMENTS);

  const filtered = assignments.filter(
    (s) =>
      (typeFilter === "all" || s.type === typeFilter) &&
      (s.subjectName.toLowerCase().includes(search.toLowerCase()) ||
        s.subjectCode.toLowerCase().includes(search.toLowerCase()))
  );

  const unassigned = assignments.filter((s) => !s.facultyId);

  function openFacultyDialog(s: SA) {
    setSelectedSubject(s);
    setNewFacultyId(s.facultyId ?? "");
    setAssignFacultyOpen(true);
  }

  function openSectionDialog(s: SA) {
    setSelectedSubject(s);
    setSelectedSections([...s.sections]);
    setAssignSectionOpen(true);
  }

  function saveFaculty() {
    if (!selectedSubject || !newFacultyId) return;
    const fac = HOD_FACULTY.find((f) => f.id === newFacultyId);
    setAssignments((prev) =>
      prev.map((s) =>
        s.id === selectedSubject.id
          ? { ...s, facultyId: newFacultyId, facultyName: fac?.name ?? null }
          : s
      )
    );
    setAssignFacultyOpen(false);
  }

  function saveSections() {
    if (!selectedSubject) return;
    const enrolled = selectedSections.reduce(
      (sum, sid) => sum + (HOD_SECTIONS.find((s) => s.id === sid)?.enrolled ?? 0),
      0
    );
    setAssignments((prev) =>
      prev.map((s) =>
        s.id === selectedSubject.id ? { ...s, sections: selectedSections, enrolledCount: enrolled } : s
      )
    );
    setAssignSectionOpen(false);
  }

  const typeBadge = (type: string) => {
    const map: Record<string, "info" | "success" | "purple" | "warning"> = {
      theory: "info", lab: "success", project: "purple", elective: "warning",
    };
    return map[type] ?? "neutral";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Subject Management</h1>
        <p className="text-sm text-slate-500 mt-0.5">Assign faculty and sections to department subjects — CSE Dept.</p>
      </div>

      {/* Alert: unassigned subjects */}
      {unassigned.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-center gap-3">
          <AlertCircle size={15} className="text-amber-600 shrink-0" />
          <span className="text-sm text-amber-800">
            <strong>{unassigned.length}</strong> subject{unassigned.length > 1 ? "s" : ""} without faculty assignment:&nbsp;
            {unassigned.map((s) => s.subjectCode).join(", ")}
          </span>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="w-full pl-8 pr-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300"
            placeholder="Search subjects…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="all">All Types</option>
          <option value="theory">Theory</option>
          <option value="lab">Lab</option>
          <option value="elective">Elective</option>
          <option value="project">Project</option>
        </select>
      </div>

      <Tabs tabs={TABS} active={activeTab} onChange={setActiveTab} />

      {/* ─── Faculty Assignment Tab ─────────────────────────── */}
      {activeTab === "faculty-assign" && (
        <SectionCard title="Faculty Assignments" subtitle={`${filtered.length} subjects`}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left font-medium text-slate-500 pb-2 pr-4">Subject</th>
                  <th className="text-center font-medium text-slate-500 pb-2 px-2">Type</th>
                  <th className="text-center font-medium text-slate-500 pb-2 px-2">Credits</th>
                  <th className="text-center font-medium text-slate-500 pb-2 px-2">Sem</th>
                  <th className="text-left font-medium text-slate-500 pb-2 px-2">Assigned Faculty</th>
                  <th className="text-center font-medium text-slate-500 pb-2 pl-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 pr-4">
                      <div className="font-medium text-slate-800">{s.subjectName}</div>
                      <div className="text-xs text-slate-400">{s.subjectCode}</div>
                    </td>
                    <td className="py-3 px-2 text-center">
                      <Badge variant={typeBadge(s.type)} size="sm" className="capitalize">{s.type}</Badge>
                    </td>
                    <td className="py-3 px-2 text-center text-slate-600">{s.credits}</td>
                    <td className="py-3 px-2 text-center text-slate-600">{s.semester}</td>
                    <td className="py-3 px-2">
                      {s.facultyName ? (
                        <div className="flex items-center gap-2">
                          <CheckCircle2 size={13} className="text-emerald-500 shrink-0" />
                          <span className="text-sm text-slate-700">{s.facultyName}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Not assigned</span>
                      )}
                    </td>
                    <td className="py-3 pl-2 text-center">
                      <button
                        onClick={() => openFacultyDialog(s)}
                        className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1 mx-auto"
                      >
                        <UserCheck size={13} />
                        {s.facultyName ? "Change" : "Assign"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}

      {/* ─── Section Assignment Tab ─────────────────────────── */}
      {activeTab === "section-assign" && (
        <SectionCard title="Section Assignments" subtitle="Which sections each subject is taught in">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left font-medium text-slate-500 pb-2 pr-4">Subject</th>
                  <th className="text-center font-medium text-slate-500 pb-2 px-2">Type</th>
                  <th className="text-left font-medium text-slate-500 pb-2 px-2">Sections</th>
                  <th className="text-center font-medium text-slate-500 pb-2 px-2">Enrolled</th>
                  <th className="text-center font-medium text-slate-500 pb-2 pl-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 pr-4">
                      <div className="font-medium text-slate-800">{s.subjectName}</div>
                      <div className="text-xs text-slate-400">{s.subjectCode}</div>
                    </td>
                    <td className="py-3 px-2 text-center">
                      <Badge variant={typeBadge(s.type)} size="sm" className="capitalize">{s.type}</Badge>
                    </td>
                    <td className="py-3 px-2">
                      {s.sections.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {s.sections.map((sid) => {
                            const sec = HOD_SECTIONS.find((x) => x.id === sid);
                            return sec ? (
                              <span key={sid} className="text-xs bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-md px-1.5 py-0.5">
                                Sec {sec.name}
                              </span>
                            ) : null;
                          })}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic">No sections assigned</span>
                      )}
                    </td>
                    <td className="py-3 px-2 text-center text-slate-600">{s.enrolledCount || "—"}</td>
                    <td className="py-3 pl-2 text-center">
                      <button
                        onClick={() => openSectionDialog(s)}
                        className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1 mx-auto"
                      >
                        <Layers size={13} />
                        {s.sections.length > 0 ? "Edit" : "Assign"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}

      {/* ─── Assign Faculty Dialog ──────────────────────────── */}
      <Dialog
        open={assignFacultyOpen}
        onClose={() => setAssignFacultyOpen(false)}
        title="Assign Faculty"
        subtitle={selectedSubject ? `${selectedSubject.subjectCode} — ${selectedSubject.subjectName}` : ""}
        footer={
          <div className="flex justify-end gap-2">
            <button className="text-sm px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50" onClick={() => setAssignFacultyOpen(false)}>Cancel</button>
            <button className="text-sm px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700" onClick={saveFaculty}>Save Assignment</button>
          </div>
        }
      >
        <FormSection>
          <FormRow>
            <Select
              label="Select Faculty"
              value={newFacultyId}
              onChange={(e) => setNewFacultyId(e.target.value)}
              required
              placeholder="— Select a faculty member —"
              options={HOD_FACULTY.map((f) => ({ value: f.id, label: `${f.name} (${f.designation})` }))}
            />
          </FormRow>
          {newFacultyId && (() => {
            const fac = HOD_FACULTY.find((f) => f.id === newFacultyId);
            return fac ? (
              <div className="mt-2 p-3 bg-slate-50 rounded-lg text-xs space-y-1">
                <div className="flex justify-between"><span className="text-slate-500">Current Subjects</span><span className="font-medium">{fac.subjectsAssigned}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Total Students</span><span className="font-medium">{fac.totalStudents}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Completion Rate</span><span className="font-medium">{fac.completionRate}%</span></div>
              </div>
            ) : null;
          })()}
        </FormSection>
      </Dialog>

      {/* ─── Assign Sections Dialog ─────────────────────────── */}
      <Dialog
        open={assignSectionOpen}
        onClose={() => setAssignSectionOpen(false)}
        title="Assign Sections"
        subtitle={selectedSubject ? `${selectedSubject.subjectCode} — ${selectedSubject.subjectName}` : ""}
        footer={
          <div className="flex justify-end gap-2">
            <button className="text-sm px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50" onClick={() => setAssignSectionOpen(false)}>Cancel</button>
            <button className="text-sm px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700" onClick={saveSections}>Save Sections</button>
          </div>
        }
      >
        <FormSection>
          <p className="text-xs text-slate-500 mb-3">Select all sections where this subject will be taught:</p>
          <div className="space-y-2">
            {HOD_SECTIONS.map((sec) => {
              const checked = selectedSections.includes(sec.id);
              return (
                <label key={sec.id} className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg hover:border-indigo-300 cursor-pointer transition-colors">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => {
                      setSelectedSections((prev) =>
                        e.target.checked ? [...prev, sec.id] : prev.filter((id) => id !== sec.id)
                      );
                    }}
                    className="w-4 h-4 accent-indigo-600"
                  />
                  <div className="flex-1">
                    <div className="text-sm font-medium text-slate-700">Section {sec.name} — {sec.program}</div>
                    <div className="text-xs text-slate-400">Year {sec.year} · Sem {sec.semester} · {sec.enrolled}/{sec.capacity} students</div>
                  </div>
                </label>
              );
            })}
          </div>
        </FormSection>
      </Dialog>
    </div>
  );
}
