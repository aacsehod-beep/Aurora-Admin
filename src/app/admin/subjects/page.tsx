"use client";
import { useState, useMemo } from "react";
import { Plus, Pencil, Trash2, BookMarked } from "lucide-react";
import { PageHeader, SectionCard } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { Pagination } from "@/components/ui/Pagination";
import { Dialog } from "@/components/ui/Dialog";
import { Input, Select, FormRow, Textarea } from "@/components/ui/Form";
import { MOCK_SUBJECTS, MOCK_PROGRAMS, MOCK_DEPARTMENTS } from "@/lib/constants";
import type { Subject } from "@/lib/types";

const PAGE_SIZE = 8;
type FormState = { name: string; code: string; programId: string; credits: string; type: string; semester: string; description: string };
const emptyForm = (): FormState => ({ name: "", code: "", programId: "", credits: "3", type: "theory", semester: "1", description: "" });

const TYPE_OPTIONS = [
  { value: "theory", label: "Theory" },
  { value: "lab", label: "Laboratory" },
  { value: "elective", label: "Elective" },
  { value: "project", label: "Project" },
];
const CREDIT_OPTIONS = [1,2,3,4,5,6].map((n) => ({ value: String(n), label: `${n} Credit${n>1?"s":""}` }));
const SEM_OPTIONS = [1,2,3,4,5,6,7,8].map((n) => ({ value: String(n), label: `Semester ${n}` }));

export default function AdminSubjectsPage() {
  const [subjects, setSubjects] = useState<Subject[]>(MOCK_SUBJECTS);
  const [search, setSearch] = useState("");
  const [filterProgram, setFilterProgram] = useState("");
  const [filterType, setFilterType] = useState("");
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editTarget, setEditTarget] = useState<Subject | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [errors, setErrors] = useState<Partial<FormState>>({});

  const programOptions = MOCK_PROGRAMS.map((p) => ({ value: p.id, label: p.name }));

  const getProgramName = (id: string) => MOCK_PROGRAMS.find((p) => p.id === id)?.name ?? "—";

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return subjects.filter((s) =>
      (s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q)) &&
      (!filterProgram || s.programId === filterProgram) &&
      (!filterType || s.type === filterType)
    );
  }, [subjects, search, filterProgram, filterType]);

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openCreate = () => { setEditTarget(null); setForm(emptyForm()); setErrors({}); setDialogOpen(true); };
  const openEdit = (s: Subject) => { setEditTarget(s); setForm({ name: s.name, code: s.code, programId: s.programId, credits: String(s.credits), type: s.type, semester: String(s.semester), description: "" }); setErrors({}); setDialogOpen(true); };

  const validate = () => {
    const e: Partial<FormState> = {};
    if (!form.name.trim()) e.name = "Required";
    if (!form.code.trim()) e.code = "Required";
    if (!form.programId) e.programId = "Required";
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    if (editTarget) {
      setSubjects((prev) => prev.map((s) => s.id === editTarget.id ? { ...s, name: form.name, code: form.code.toUpperCase(), programId: form.programId, credits: Number(form.credits), type: form.type as Subject["type"], semester: Number(form.semester) } : s));
    } else {
      setSubjects((prev) => [...prev, { id: `sub-${Date.now()}`, name: form.name.trim(), code: form.code.trim().toUpperCase(), programId: form.programId, credits: Number(form.credits), type: form.type as Subject["type"], semester: Number(form.semester) }]);
    }
    setDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subjects"
        subtitle="Manage subjects offered across programs and semesters"
        icon={<BookMarked className="w-5 h-5 text-indigo-600" />}
        action={<Button onClick={openCreate} size="sm"><Plus className="w-4 h-4 mr-1.5" />Add Subject</Button>}
      />
      <SectionCard>
        <div className="flex flex-wrap gap-3 mb-4">
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search subjects…" className="sm:w-60" />
          <select value={filterProgram} onChange={(e) => { setFilterProgram(e.target.value); setPage(1); }} className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 outline-none focus:border-indigo-500">
            <option value="">All Programs</option>
            {MOCK_PROGRAMS.map((p) => <option key={p.id} value={p.id}>{p.code}</option>)}
          </select>
          <select value={filterType} onChange={(e) => { setFilterType(e.target.value); setPage(1); }} className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 outline-none focus:border-indigo-500">
            <option value="">All Types</option>
            {TYPE_OPTIONS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <div className="ml-auto flex items-center text-xs text-slate-500"><span className="font-medium text-slate-700 mr-1">{filtered.length}</span>subjects</div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                {["Subject","Code","Program","Sem","Credits","Type",""].map((h,i) => <th key={i} className="text-left py-2.5 px-3 font-semibold text-slate-500 text-xs uppercase tracking-wide">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {paginated.length === 0 ? (
                <tr><td colSpan={7} className="py-12 text-center text-slate-400">No subjects found</td></tr>
              ) : paginated.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/60">
                  <td className="py-3 px-3 font-medium text-slate-800">{s.name}</td>
                  <td className="py-3 px-3"><Badge variant="info">{s.code}</Badge></td>
                  <td className="py-3 px-3 text-slate-600 text-xs">{getProgramName(s.programId)}</td>
                  <td className="py-3 px-3 text-center"><Badge variant="neutral">S{s.semester}</Badge></td>
                  <td className="py-3 px-3 text-center text-slate-600">{s.credits}</td>
                  <td className="py-3 px-3"><Badge variant={s.type === "lab" ? "warning" : s.type === "elective" ? "purple" : "success"}>{s.type}</Badge></td>
                  <td className="py-3 px-3">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => openEdit(s)} className="p-1.5 rounded hover:bg-indigo-50 text-slate-400 hover:text-indigo-600"><Pencil className="w-3.5 h-3.5" /></button>
                      <button onClick={() => setDeleteId(s.id)} className="p-1.5 rounded hover:bg-red-50 text-slate-400 hover:text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onPageChange={setPage} />
      </SectionCard>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title={editTarget ? "Edit Subject" : "Add Subject"} size="md"
        footer={<div className="flex gap-2 justify-end"><Button variant="ghost" onClick={() => setDialogOpen(false)}>Cancel</Button><Button onClick={handleSave}>{editTarget ? "Save Changes" : "Create"}</Button></div>}>
        <div className="space-y-4">
          <FormRow cols={2}>
            <Input label="Subject Name" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} error={errors.name} placeholder="e.g. Data Structures" />
            <Input label="Code" required value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))} error={errors.code} placeholder="e.g. CS201" />
          </FormRow>
          <Select label="Program" required value={form.programId} onChange={(e) => setForm((f) => ({ ...f, programId: e.target.value }))} options={programOptions} placeholder="Select program…" error={errors.programId} />
          <FormRow cols={3}>
            <Select label="Type" value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))} options={TYPE_OPTIONS} />
            <Select label="Semester" value={form.semester} onChange={(e) => setForm((f) => ({ ...f, semester: e.target.value }))} options={SEM_OPTIONS} />
            <Select label="Credits" value={form.credits} onChange={(e) => setForm((f) => ({ ...f, credits: e.target.value }))} options={CREDIT_OPTIONS} />
          </FormRow>
          <Textarea label="Description" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Optional subject description…" rows={2} />
        </div>
      </Dialog>

      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Subject" size="sm"
        footer={<div className="flex gap-2 justify-end"><Button variant="ghost" onClick={() => setDeleteId(null)}>Cancel</Button><Button variant="danger" onClick={() => { setSubjects((p) => p.filter((s) => s.id !== deleteId)); setDeleteId(null); }}>Delete</Button></div>}>
        <p className="text-sm text-slate-600">Delete <strong>{subjects.find((s) => s.id === deleteId)?.name}</strong>? Assessment and grade data will also be affected.</p>
      </Dialog>
    </div>
  );
}
