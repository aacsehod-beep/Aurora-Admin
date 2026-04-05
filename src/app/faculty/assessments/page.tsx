"use client";

import { useState } from "react";
import {
  Plus, Edit2, Trash2, Send, ChevronRight, Clock, CheckCircle2,
  Users, BookOpen, AlertCircle,
} from "lucide-react";
import { SectionCard } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Dialog } from "@/components/ui/Dialog";
import { Input, Select, Textarea, FormRow, FormSection } from "@/components/ui/Form";
import {
  FACULTY_ASSESSMENTS,
  MY_SUBJECTS,
  MY_SECTIONS,
  CURRENT_WEEK,
} from "@/lib/mock-faculty";
import type { FacultyAssessment, AssessmentStatus } from "@/lib/mock-faculty";
import { cn } from "@/lib/utils";

const WEEKS = [
  ...Array.from({ length: 10 }, (_, i) => ({ num: i + 1, label: `Wk ${i + 1}` })),
  { num: 11, label: "Assess. Wk" },
];

type AssessmentForm = {
  subjectId: string;
  sectionIds: string[];
  weekNumber: string;
  title: string;
  type: string;
  maxMarks: string;
  weightage: string;
  dueDate: string;
  submissionStart: string;
  submissionEnd: string;
  instructions: string;
};

const EMPTY_FORM: AssessmentForm = {
  subjectId: "", sectionIds: [], weekNumber: "",
  title: "", type: "quiz", maxMarks: "", weightage: "",
  dueDate: "", submissionStart: "", submissionEnd: "",
  instructions: "",
};

function assessmentToForm(a: FacultyAssessment): AssessmentForm {
  return {
    subjectId: a.subjectId, sectionIds: [...a.sectionIds],
    weekNumber: String(a.weekNumber), title: a.title, type: a.type,
    maxMarks: String(a.maxMarks), weightage: String(a.weightage),
    dueDate: a.dueDate, submissionStart: a.submissionStart,
    submissionEnd: a.submissionEnd, instructions: a.instructions,
  };
}

function statusBadge(s: AssessmentStatus) {
  if (s === "draft")            return <Badge variant="neutral" size="sm">Draft</Badge>;
  if (s === "pending_approval") return <Badge variant="warning" size="sm" dot>Pending Approval</Badge>;
  if (s === "approved")         return <Badge variant="info"    size="sm" dot>Approved</Badge>;
  if (s === "evaluated")        return <Badge variant="purple"  size="sm" dot>Evaluated</Badge>;
  if (s === "published")        return <Badge variant="success" size="sm" dot>Published</Badge>;
  return null;
}

function typeBadge(t: string) {
  const map: Record<string, "info" | "success" | "purple" | "warning" | "neutral"> = {
    quiz: "info", assignment: "neutral", lab: "success",
    midterm: "warning", project: "purple", presentation: "info", final: "warning",
  };
  return <Badge variant={map[t] ?? "neutral"} size="sm" className="capitalize">{t}</Badge>;
}

export default function FacultyAssessmentsPage() {
  const [activeWeek, setActiveWeek] = useState(CURRENT_WEEK);
  const [assessments, setAssessments] = useState(FACULTY_ASSESSMENTS);
  const [dialogOpen, setDialogOpen]       = useState(false);
  const [editTarget, setEditTarget]       = useState<FacultyAssessment | null>(null);
  const [form, setForm]                   = useState<AssessmentForm>(EMPTY_FORM);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [formErrors, setFormErrors]       = useState<Partial<Record<keyof AssessmentForm, string>>>({});

  const weekAssessments = assessments.filter((a) => a.weekNumber === activeWeek);

  function openCreate() {
    setEditTarget(null);
    setForm({ ...EMPTY_FORM, weekNumber: String(activeWeek) });
    setFormErrors({});
    setDialogOpen(true);
  }

  function openEdit(a: FacultyAssessment) {
    setEditTarget(a);
    setForm(assessmentToForm(a));
    setFormErrors({});
    setDialogOpen(true);
  }

  function validate(): boolean {
    const errs: Partial<Record<keyof AssessmentForm, string>> = {};
    if (!form.subjectId)      errs.subjectId     = "Required";
    if (!form.title.trim())   errs.title         = "Required";
    if (!form.maxMarks)       errs.maxMarks      = "Required";
    if (!form.dueDate)        errs.dueDate       = "Required";
    if (!form.submissionEnd)  errs.submissionEnd = "Required";
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSave() {
    if (!validate()) return;
    const subject = MY_SUBJECTS.find((s) => s.id === form.subjectId)!;
    const totalStudents = MY_SECTIONS
      .filter((s) => form.sectionIds.includes(s.id))
      .reduce((sum, s) => sum + s.enrolled, 0);

    if (editTarget) {
      setAssessments((prev) =>
        prev.map((a) =>
          a.id === editTarget.id
            ? { ...a, subjectId: form.subjectId, subjectCode: subject.subjectCode,
                subjectName: subject.subjectName, sectionIds: form.sectionIds,
                weekNumber: Number(form.weekNumber), title: form.title,
                type: form.type as FacultyAssessment["type"], maxMarks: Number(form.maxMarks),
                weightage: Number(form.weightage), dueDate: form.dueDate,
                submissionStart: form.submissionStart, submissionEnd: form.submissionEnd,
                instructions: form.instructions, totalStudents }
            : a
        )
      );
    } else {
      const newA: FacultyAssessment = {
        id: `fa-${Date.now()}`,
        subjectId: form.subjectId, subjectCode: subject.subjectCode,
        subjectName: subject.subjectName, sectionIds: form.sectionIds,
        weekNumber: Number(form.weekNumber), title: form.title,
        type: form.type as FacultyAssessment["type"], maxMarks: Number(form.maxMarks),
        weightage: Number(form.weightage), dueDate: form.dueDate,
        submissionStart: form.submissionStart || form.dueDate,
        submissionEnd: form.submissionEnd, instructions: form.instructions,
        status: "draft", totalStudents, submissionsReceived: 0,
        lateSubmissions: 0, evaluatedCount: 0,
        createdAt: new Date().toISOString().split("T")[0],
      };
      setAssessments((prev) => [...prev, newA]);
      setActiveWeek(newA.weekNumber);
    }
    setDialogOpen(false);
  }

  function handleDelete(id: string) {
    setAssessments((prev) => prev.filter((a) => a.id !== id));
    setDeleteConfirm(null);
  }

  function handleSubmitApproval(id: string) {
    setAssessments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "pending_approval" as AssessmentStatus } : a))
    );
  }

  const pendingCount = assessments.filter((a) => a.status === "pending_approval").length;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Assessment Management</h1>
          <p className="text-sm text-slate-500 mt-0.5">Create and manage weekly assessments for your subjects.</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          <Plus size={15} /> New Assessment
        </button>
      </div>

      {pendingCount > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-center gap-3">
          <AlertCircle size={14} className="text-amber-600 shrink-0" />
          <span className="text-sm text-amber-800">
            <strong>{pendingCount}</strong> assessment{pendingCount > 1 ? "s" : ""} pending HOD approval.
          </span>
        </div>
      )}

      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Clock size={12} />
        <span>Current teaching week: <strong className="text-indigo-700">Week {CURRENT_WEEK}</strong></span>
      </div>

      {/* Week tab bar */}
      <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-thin">
        {WEEKS.map((w) => {
          const count = assessments.filter((a) => a.weekNumber === w.num).length;
          const isCurrent = w.num === CURRENT_WEEK;
          const isActive  = w.num === activeWeek;
          return (
            <button
              key={w.num}
              onClick={() => setActiveWeek(w.num)}
              className={cn(
                "shrink-0 flex flex-col items-center px-4 py-2 rounded-xl text-xs font-medium transition-colors border",
                isActive
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : isCurrent
                  ? "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100"
                  : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
              )}
            >
              <span>{w.label}</span>
              {count > 0 && (
                <span className={cn("mt-0.5 text-[10px]", isActive ? "text-indigo-200" : "text-slate-400")}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Week content */}
      <SectionCard
        title={activeWeek === 11 ? "Assessment Week" : `Week ${activeWeek}`}
        subtitle={activeWeek === CURRENT_WEEK ? "Current week — active submission window" : activeWeek < CURRENT_WEEK ? "Past week" : "Upcoming week"}
        action={
          <button onClick={openCreate} className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800">
            <Plus size={12} /> Add
          </button>
        }
      >
        {weekAssessments.length === 0 ? (
          <div className="py-10 text-center">
            <BookOpen size={32} className="mx-auto text-slate-200 mb-3" />
            <p className="text-sm text-slate-400">No assessments for this week.</p>
            <button onClick={openCreate} className="mt-3 text-xs font-medium text-indigo-600 hover:underline">Create one &rarr;</button>
          </div>
        ) : (
          <div className="space-y-3">
            {weekAssessments.map((a) => (
              <div key={a.id} className="border border-slate-200 rounded-xl p-4 hover:border-slate-300 transition-colors bg-white">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-slate-800 text-sm">{a.title}</h3>
                      {typeBadge(a.type)}
                      {statusBadge(a.status)}
                    </div>
                    <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-slate-500">
                      <span>{a.subjectCode} — {a.subjectName}</span>
                      <span className="flex items-center gap-1"><Users size={11} />{a.submissionsReceived}/{a.totalStudents} submitted</span>
                      <span>Max: {a.maxMarks} marks ({a.weightage}%)</span>
                      <span>Due: {a.dueDate}</span>
                    </div>
                    <div className="flex gap-1 mt-2 flex-wrap">
                      {a.sectionIds.map((sid) => {
                        const sec = MY_SECTIONS.find((s) => s.id === sid);
                        return sec ? (
                          <span key={sid} className="text-[10px] bg-slate-100 text-slate-600 rounded-md px-1.5 py-0.5">Sec {sec.name}</span>
                        ) : null;
                      })}
                    </div>
                    {(a.status === "evaluated" || a.status === "published") && (
                      <div className="mt-2 flex items-center gap-2 text-xs">
                        <CheckCircle2 size={12} className="text-emerald-500" />
                        <span className="text-slate-500">{a.evaluatedCount}/{a.totalStudents} evaluated{a.publishedAt && ` · Published ${a.publishedAt}`}</span>
                      </div>
                    )}
                    {a.instructions && (
                      <p className="mt-2 text-xs text-slate-400 italic truncate">{a.instructions}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {a.status === "draft" && (
                      <>
                        <button onClick={() => openEdit(a)} className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors" title="Edit">
                          <Edit2 size={14} />
                        </button>
                        <button onClick={() => setDeleteConfirm(a.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors" title="Delete">
                          <Trash2 size={14} />
                        </button>
                        <button
                          onClick={() => handleSubmitApproval(a.id)}
                          className="flex items-center gap-1 text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-1.5 rounded-lg transition-colors"
                        >
                          <Send size={11} /> Submit
                        </button>
                      </>
                    )}
                    {a.status !== "draft" && <ChevronRight size={14} className="text-slate-300" />}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {/* Summary table */}
      <SectionCard title="All Assessments" subtitle="Across all weeks">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left font-medium text-slate-500 pb-2 pr-4">Title</th>
                <th className="text-center font-medium text-slate-500 pb-2 px-2">Wk</th>
                <th className="text-left font-medium text-slate-500 pb-2 px-2">Subject</th>
                <th className="text-center font-medium text-slate-500 pb-2 px-2">Type</th>
                <th className="text-center font-medium text-slate-500 pb-2 px-2">Marks</th>
                <th className="text-center font-medium text-slate-500 pb-2 px-2">Due</th>
                <th className="text-center font-medium text-slate-500 pb-2 pl-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {assessments.map((a) => (
                <tr
                  key={a.id}
                  className={cn("hover:bg-slate-50 transition-colors cursor-pointer", a.weekNumber === activeWeek && "bg-indigo-50/40")}
                  onClick={() => setActiveWeek(a.weekNumber)}
                >
                  <td className="py-2.5 pr-4 font-medium text-slate-800">{a.title}</td>
                  <td className="py-2.5 px-2 text-center">
                    <span className={cn("text-xs font-medium px-1.5 py-0.5 rounded-full",
                      a.weekNumber === 11 ? "bg-purple-100 text-purple-700" :
                      a.weekNumber === CURRENT_WEEK ? "bg-indigo-100 text-indigo-700" :
                      "bg-slate-100 text-slate-600"
                    )}>
                      {a.weekNumber === 11 ? "Asmt" : `W${a.weekNumber}`}
                    </span>
                  </td>
                  <td className="py-2.5 px-2 text-slate-500 text-xs">{a.subjectCode}</td>
                  <td className="py-2.5 px-2 text-center">{typeBadge(a.type)}</td>
                  <td className="py-2.5 px-2 text-center text-slate-600">{a.maxMarks}</td>
                  <td className="py-2.5 px-2 text-center text-slate-500 text-xs">{a.dueDate}</td>
                  <td className="py-2.5 pl-2 text-center">{statusBadge(a.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Create / Edit Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={editTarget ? "Edit Assessment" : "Create Assessment"}
        subtitle={editTarget ? `Editing: ${editTarget.title}` : "New assessment for your class"}
        size="lg"
        footer={
          <div className="flex justify-end gap-2">
            <button className="text-sm px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50" onClick={() => setDialogOpen(false)}>Cancel</button>
            <button className="text-sm px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700" onClick={handleSave}>Save as Draft</button>
          </div>
        }
      >
        <div className="space-y-5">
          <FormSection title="Basic Info">
            <FormRow cols={2}>
              <Select
                label="Subject" value={form.subjectId}
                onChange={(e) => setForm((f) => ({ ...f, subjectId: e.target.value }))}
                required placeholder="— Select subject —"
                options={MY_SUBJECTS.map((s) => ({ value: s.id, label: `${s.subjectCode} — ${s.subjectName}` }))}
                error={formErrors.subjectId}
              />
              <Select
                label="Week" value={form.weekNumber}
                onChange={(e) => setForm((f) => ({ ...f, weekNumber: e.target.value }))}
                required placeholder="— Select week —"
                options={[
                  ...Array.from({ length: 10 }, (_, i) => ({ value: String(i + 1), label: `Week ${i + 1}${i + 1 === CURRENT_WEEK ? " (current)" : ""}` })),
                  { value: "11", label: "Assessment Week" },
                ]}
                error={formErrors.weekNumber}
              />
            </FormRow>
            <Input
              label="Assessment Title" value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g. Quiz 1 — Arrays & Linked Lists"
              required error={formErrors.title}
            />
            <FormRow cols={2}>
              <Select
                label="Type" value={form.type}
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                options={[
                  { value: "quiz", label: "Quiz" },
                  { value: "assignment", label: "Assignment" },
                  { value: "lab", label: "Lab" },
                  { value: "midterm", label: "Midterm" },
                  { value: "project", label: "Project" },
                  { value: "presentation", label: "Presentation" },
                  { value: "final", label: "Final Exam" },
                ]}
              />
              <Select
                label="Section" value={form.sectionIds[0] ?? ""}
                onChange={(e) => setForm((f) => ({ ...f, sectionIds: e.target.value ? [e.target.value] : [] }))}
                placeholder="— Select section —"
                options={MY_SECTIONS.map((s) => ({ value: s.id, label: `Section ${s.name} (${s.enrolled} students)` }))}
                hint="Additional sections can be added later"
              />
            </FormRow>
          </FormSection>
          <FormSection title="Marks & Schedule">
            <FormRow cols={2}>
              <Input label="Max Marks" type="number" min="1" value={form.maxMarks}
                onChange={(e) => setForm((f) => ({ ...f, maxMarks: e.target.value }))}
                required error={formErrors.maxMarks}
              />
              <Input label="Weightage (%)" type="number" min="1" max="100" value={form.weightage}
                onChange={(e) => setForm((f) => ({ ...f, weightage: e.target.value }))}
              />
            </FormRow>
            <FormRow cols={3}>
              <Input label="Due Date" type="date" value={form.dueDate}
                onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
                required error={formErrors.dueDate}
              />
              <Input label="Submission Opens" type="date" value={form.submissionStart}
                onChange={(e) => setForm((f) => ({ ...f, submissionStart: e.target.value }))}
              />
              <Input label="Submission Closes" type="date" value={form.submissionEnd}
                onChange={(e) => setForm((f) => ({ ...f, submissionEnd: e.target.value }))}
                required error={formErrors.submissionEnd}
              />
            </FormRow>
          </FormSection>
          <FormSection title="Instructions">
            <Textarea label="Instructions for Students" value={form.instructions}
              onChange={(e) => setForm((f) => ({ ...f, instructions: e.target.value }))}
              rows={3} placeholder="Describe what students need to do, format requirements, etc."
            />
          </FormSection>
        </div>
      </Dialog>

      {/* Delete confirm */}
      <Dialog
        open={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Delete Assessment" subtitle="This cannot be undone." size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <button className="text-sm px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50" onClick={() => setDeleteConfirm(null)}>Cancel</button>
            <button className="text-sm px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700" onClick={() => deleteConfirm && handleDelete(deleteConfirm)}>Delete</button>
          </div>
        }
      >
        <p className="text-sm text-slate-600">Are you sure you want to delete this draft assessment?</p>
      </Dialog>
    </div>
  );
}
