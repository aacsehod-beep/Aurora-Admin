"use client";
import { useState, useMemo } from "react";
import { Plus, Pencil, Trash2, ClipboardCheck, Eye, EyeOff } from "lucide-react";
import { PageHeader, SectionCard } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { Pagination } from "@/components/ui/Pagination";
import { Dialog } from "@/components/ui/Dialog";
import { Input, Select, FormRow, FormSection, Textarea } from "@/components/ui/Form";
import { Tabs } from "@/components/ui/Tabs";
import { MOCK_ASSESSMENTS, MOCK_SUBJECTS, MOCK_SECTIONS, MOCK_TERMS, MOCK_PROGRAMS } from "@/lib/constants";
import type { AssessmentTemplate } from "@/lib/types";

const PAGE_SIZE = 8;

type FormState = {
  title: string; subjectId: string; termId: string; weekNumber: string;
  type: string; maxMarks: string; weightage: string; dueDate: string;
  isPublished: boolean; instructions: string;
};
const emptyForm = (): FormState => ({
  title: "", subjectId: "", termId: "", weekNumber: "1",
  type: "quiz", maxMarks: "20", weightage: "5", dueDate: "",
  isPublished: false, instructions: "",
});

const TYPE_OPTIONS = [
  { value: "quiz", label: "Quiz" },
  { value: "assignment", label: "Assignment" },
  { value: "lab", label: "Lab Report" },
  { value: "project", label: "Project" },
  { value: "midterm", label: "Midterm" },
  { value: "presentation", label: "Presentation" },
];

const WEEK_OPTIONS = Array.from({ length: 10 }, (_, i) => ({ value: String(i + 1), label: i === 9 ? `Week ${i + 1} (Exam Week)` : `Week ${i + 1}` }));

const TYPE_BADGE: Record<string, "info" | "warning" | "success" | "purple" | "neutral" | "danger"> = {
  quiz: "info",
  assignment: "warning",
  lab: "success",
  project: "purple",
  midterm: "danger",
  presentation: "neutral",
};

export default function AdminAssessmentsPage() {
  const [assessments, setAssessments] = useState<AssessmentTemplate[]>(MOCK_ASSESSMENTS);
  const [activeTab, setActiveTab] = useState("published");
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterSubject, setFilterSubject] = useState("");
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editTarget, setEditTarget] = useState<AssessmentTemplate | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [errors, setErrors] = useState<Partial<FormState>>({});

  const subjectOptions = MOCK_SUBJECTS.map((s) => ({ value: s.id, label: `${s.code} – ${s.name}` }));
  const termOptions = MOCK_TERMS.map((t) => ({ value: t.id, label: t.label }));

  const getSubjectName = (id: string) => MOCK_SUBJECTS.find((s) => s.id === id)?.code ?? "—";
  const getTermLabel = (id: string) => MOCK_TERMS.find((t) => t.id === id)?.label ?? "—";

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    const isPublished = activeTab === "published";
    return assessments.filter((a) =>
      a.isPublished === isPublished &&
      (a.title.toLowerCase().includes(q) || getSubjectName(a.subjectId).toLowerCase().includes(q)) &&
      (!filterType || a.type === filterType) &&
      (!filterSubject || a.subjectId === filterSubject)
    );
  }, [assessments, search, filterType, filterSubject, activeTab]);

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openCreate = () => { setEditTarget(null); setForm(emptyForm()); setErrors({}); setDialogOpen(true); };
  const openEdit = (a: AssessmentTemplate) => {
    setEditTarget(a);
    setForm({ title: a.title, subjectId: a.subjectId, termId: a.termId, weekNumber: String(a.weekNumber), type: a.type, maxMarks: String(a.maxMarks), weightage: String(a.weightage), dueDate: a.dueDate ?? "", isPublished: a.isPublished, instructions: "" });
    setErrors({});
    setDialogOpen(true);
  };

  const validate = () => {
    const e: Partial<FormState> = {};
    if (!form.title.trim()) e.title = "Required";
    if (!form.subjectId) e.subjectId = "Required";
    if (!form.termId) e.termId = "Required";
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    if (editTarget) {
      setAssessments((prev) => prev.map((a) => a.id === editTarget.id ? { ...a, title: form.title, subjectId: form.subjectId, termId: form.termId, weekNumber: Number(form.weekNumber), type: form.type as AssessmentTemplate["type"], maxMarks: Number(form.maxMarks), weightage: Number(form.weightage), dueDate: form.dueDate || undefined, isPublished: form.isPublished } : a));
    } else {
      setAssessments((prev) => [...prev, { id: `asmt-${Date.now()}`, title: form.title, subjectId: form.subjectId, termId: form.termId, weekNumber: Number(form.weekNumber), type: form.type as AssessmentTemplate["type"], maxMarks: Number(form.maxMarks), weightage: Number(form.weightage), dueDate: form.dueDate || undefined, isPublished: form.isPublished }]);
    }
    setDialogOpen(false);
  };

  const togglePublish = (id: string) => setAssessments((prev) => prev.map((a) => a.id === id ? { ...a, isPublished: !a.isPublished } : a));

  const tabs = [
    { key: "published", label: "Published", badge: assessments.filter((a) => a.isPublished).length },
    { key: "drafts", label: "Drafts", badge: assessments.filter((a) => !a.isPublished).length },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assessment Templates"
        subtitle="Create and manage assessment templates for subjects and terms"
        icon={<ClipboardCheck className="w-5 h-5 text-indigo-600" />}
        action={<Button onClick={openCreate} size="sm"><Plus className="w-4 h-4 mr-1.5" />Create Template</Button>}
      />

      <SectionCard>
        <Tabs tabs={tabs} active={activeTab} onChange={(k) => { setActiveTab(k); setPage(1); }} className="mb-4" />
        <div className="flex flex-wrap gap-3 mb-4">
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search assessments…" className="sm:w-60" />
          <select value={filterSubject} onChange={(e) => { setFilterSubject(e.target.value); setPage(1); }} className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 outline-none focus:border-indigo-500">
            <option value="">All Subjects</option>
            {MOCK_SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.code}</option>)}
          </select>
          <select value={filterType} onChange={(e) => { setFilterType(e.target.value); setPage(1); }} className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 outline-none focus:border-indigo-500">
            <option value="">All Types</option>
            {TYPE_OPTIONS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <div className="ml-auto flex items-center text-xs text-slate-500"><span className="font-medium text-slate-700 mr-1">{filtered.length}</span>assessments</div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                {["Title","Subject","Term","Week","Type","Marks","Weight","Due",""].map((h,i) => <th key={i} className="text-left py-2.5 px-3 font-semibold text-slate-500 text-xs uppercase tracking-wide">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {paginated.length === 0 ? (
                <tr><td colSpan={9} className="py-12 text-center text-slate-400">No assessments found</td></tr>
              ) : paginated.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/60">
                  <td className="py-3 px-3 font-medium text-slate-800 max-w-[200px] truncate">{a.title}</td>
                  <td className="py-3 px-3"><Badge variant="info">{getSubjectName(a.subjectId)}</Badge></td>
                  <td className="py-3 px-3 text-slate-500 text-xs">{getTermLabel(a.termId)}</td>
                  <td className="py-3 px-3 text-center"><Badge variant="neutral">W{a.weekNumber}</Badge></td>
                  <td className="py-3 px-3"><Badge variant={TYPE_BADGE[a.type]}>{a.type}</Badge></td>
                  <td className="py-3 px-3 text-center text-slate-700 font-medium">{a.maxMarks}</td>
                  <td className="py-3 px-3 text-center text-slate-500">{a.weightage}%</td>
                  <td className="py-3 px-3 text-slate-500 text-xs">{a.dueDate ?? "—"}</td>
                  <td className="py-3 px-3">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => togglePublish(a.id)} title={a.isPublished ? "Unpublish" : "Publish"} className={`p-1.5 rounded transition-colors ${a.isPublished ? "hover:bg-orange-50 text-slate-400 hover:text-orange-600" : "hover:bg-green-50 text-slate-400 hover:text-green-600"}`}>
                        {a.isPublished ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                      <button onClick={() => openEdit(a)} className="p-1.5 rounded hover:bg-indigo-50 text-slate-400 hover:text-indigo-600"><Pencil className="w-3.5 h-3.5" /></button>
                      <button onClick={() => setDeleteId(a.id)} className="p-1.5 rounded hover:bg-red-50 text-slate-400 hover:text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onPageChange={setPage} />
      </SectionCard>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title={editTarget ? "Edit Assessment" : "Create Assessment Template"} size="lg"
        footer={<div className="flex gap-2 justify-end"><Button variant="ghost" onClick={() => setDialogOpen(false)}>Cancel</Button><Button onClick={handleSave}>{editTarget ? "Save Changes" : "Create"}</Button></div>}>
        <div className="space-y-5">
          <FormSection title="Basic Info">
            <Input label="Title" required value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} error={errors.title} placeholder="e.g. Week 1 Quiz – Arrays" />
            <FormRow cols={2}>
              <Select label="Subject" required value={form.subjectId} onChange={(e) => setForm((f) => ({ ...f, subjectId: e.target.value }))} options={subjectOptions} placeholder="Select subject…" error={errors.subjectId} />
              <Select label="Term" required value={form.termId} onChange={(e) => setForm((f) => ({ ...f, termId: e.target.value }))} options={termOptions} placeholder="Select term…" error={errors.termId} />
            </FormRow>
          </FormSection>

          <FormSection title="Configuration">
            <FormRow cols={2}>
              <Select label="Type" value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))} options={TYPE_OPTIONS} />
              <Select label="Week" value={form.weekNumber} onChange={(e) => setForm((f) => ({ ...f, weekNumber: e.target.value }))} options={WEEK_OPTIONS} />
            </FormRow>
            <FormRow cols={3}>
              <Input label="Max Marks" type="number" value={form.maxMarks} onChange={(e) => setForm((f) => ({ ...f, maxMarks: e.target.value }))} />
              <Input label="Weightage (%)" type="number" value={form.weightage} onChange={(e) => setForm((f) => ({ ...f, weightage: e.target.value }))} />
              <Input label="Due Date" type="date" value={form.dueDate} onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))} />
            </FormRow>
          </FormSection>

          <FormSection title="Additional">
            <Textarea label="Instructions" value={form.instructions} onChange={(e) => setForm((f) => ({ ...f, instructions: e.target.value }))} placeholder="Optional instructions for students…" rows={3} />
            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))} className="w-4 h-4 rounded accent-indigo-600" />
              <span className="text-sm text-slate-700">Publish immediately (students can see this assessment)</span>
            </label>
          </FormSection>
        </div>
      </Dialog>

      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Assessment" size="sm"
        footer={<div className="flex gap-2 justify-end"><Button variant="ghost" onClick={() => setDeleteId(null)}>Cancel</Button><Button variant="danger" onClick={() => { setAssessments((p) => p.filter((a) => a.id !== deleteId)); setDeleteId(null); }}>Delete</Button></div>}>
        <p className="text-sm text-slate-600">Delete <strong>{assessments.find((a) => a.id === deleteId)?.title}</strong>? All student submissions will be lost.</p>
      </Dialog>
    </div>
  );
}

