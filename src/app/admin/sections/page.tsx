"use client";
import { useState, useMemo } from "react";
import { Plus, Pencil, Trash2, Layers } from "lucide-react";
import { PageHeader, SectionCard } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { Pagination } from "@/components/ui/Pagination";
import { Dialog } from "@/components/ui/Dialog";
import { Input, Select, FormRow } from "@/components/ui/Form";
import { MOCK_SECTIONS, MOCK_PROGRAMS, MOCK_TERMS, MOCK_DEPARTMENTS } from "@/lib/constants";
import type { Section } from "@/lib/types";

const PAGE_SIZE = 8;
type FormState = { name: string; programId: string; year: string; semester: string; termId: string; capacity: string };
const emptyForm = (): FormState => ({ name: "", programId: "", year: "1", semester: "1", termId: "", capacity: "60" });

export default function AdminSectionsPage() {
  const [sections, setSections] = useState<Section[]>(MOCK_SECTIONS);
  const [search, setSearch] = useState("");
  const [filterProgram, setFilterProgram] = useState("");
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editTarget, setEditTarget] = useState<Section | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [errors, setErrors] = useState<Partial<FormState>>({});

  const programOptions = MOCK_PROGRAMS.map((p) => ({ value: p.id, label: p.name }));
  const termOptions = MOCK_TERMS.map((t) => ({ value: t.id, label: `${t.label} (${t.academicYearId})` }));
  const yearOptions = [1,2,3,4].map((n) => ({ value: String(n), label: `Year ${n}` }));
  const semOptions = [1,2,3,4,5,6,7,8].map((n) => ({ value: String(n), label: `Semester ${n}` }));

  const getProgramName = (id: string) => MOCK_PROGRAMS.find((p) => p.id === id)?.name ?? "—";
  const getTermLabel = (id?: string) => MOCK_TERMS.find((t) => t.id === id)?.label ?? "—";

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return sections.filter((s) =>
      (s.name.toLowerCase().includes(q) || getProgramName(s.programId).toLowerCase().includes(q)) &&
      (!filterProgram || s.programId === filterProgram)
    );
  }, [sections, search, filterProgram]);

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openCreate = () => { setEditTarget(null); setForm(emptyForm()); setErrors({}); setDialogOpen(true); };
  const openEdit = (s: Section) => { setEditTarget(s); setForm({ name: s.name, programId: s.programId, year: String(s.year), semester: String(s.semester), termId: s.termId ?? "", capacity: String(s.capacity ?? 60) }); setErrors({}); setDialogOpen(true); };

  const validate = () => {
    const e: Partial<FormState> = {};
    if (!form.name.trim()) e.name = "Required";
    if (!form.programId) e.programId = "Required";
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    if (editTarget) {
      setSections((prev) => prev.map((s) => s.id === editTarget.id ? { ...s, name: form.name, programId: form.programId, year: Number(form.year), semester: Number(form.semester), termId: form.termId || undefined, capacity: Number(form.capacity) } : s));
    } else {
      setSections((prev) => [...prev, { id: `sec-${Date.now()}`, name: form.name.trim(), programId: form.programId, year: Number(form.year), semester: Number(form.semester), termId: form.termId || undefined, capacity: Number(form.capacity) }]);
    }
    setDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sections"
        subtitle="Manage class sections for each program and semester"
        icon={<Layers className="w-5 h-5 text-indigo-600" />}
        action={<Button onClick={openCreate} size="sm"><Plus className="w-4 h-4 mr-1.5" />Add Section</Button>}
      />
      <SectionCard>
        <div className="flex flex-wrap gap-3 mb-4">
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search sections…" className="sm:w-60" />
          <select value={filterProgram} onChange={(e) => { setFilterProgram(e.target.value); setPage(1); }} className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 outline-none focus:border-indigo-500">
            <option value="">All Programs</option>
            {MOCK_PROGRAMS.map((p) => <option key={p.id} value={p.id}>{p.code}</option>)}
          </select>
          <div className="ml-auto flex items-center text-xs text-slate-500"><span className="font-medium text-slate-700 mr-1">{filtered.length}</span>sections</div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                {["Section","Program","Year","Semester","Term","Capacity",""].map((h,i) => <th key={i} className="text-left py-2.5 px-3 font-semibold text-slate-500 text-xs uppercase tracking-wide">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {paginated.length === 0 ? (
                <tr><td colSpan={7} className="py-12 text-center text-slate-400">No sections found</td></tr>
              ) : paginated.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/60">
                  <td className="py-3 px-3 font-medium text-slate-800">Section {s.name}</td>
                  <td className="py-3 px-3 text-slate-600 text-xs">{getProgramName(s.programId)}</td>
                  <td className="py-3 px-3"><Badge variant="neutral">Y{s.year}</Badge></td>
                  <td className="py-3 px-3"><Badge variant="info">Sem {s.semester}</Badge></td>
                  <td className="py-3 px-3 text-slate-500 text-xs">{getTermLabel(s.termId)}</td>
                  <td className="py-3 px-3 text-slate-500">{s.capacity ?? 60}</td>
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

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title={editTarget ? "Edit Section" : "Add Section"} size="md"
        footer={<div className="flex gap-2 justify-end"><Button variant="ghost" onClick={() => setDialogOpen(false)}>Cancel</Button><Button onClick={handleSave}>{editTarget ? "Save Changes" : "Create"}</Button></div>}>
        <div className="space-y-4">
          <FormRow cols={2}>
            <Input label="Section Name" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} error={errors.name} placeholder="e.g. A" />
            <Input label="Capacity" value={form.capacity} onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))} placeholder="60" type="number" />
          </FormRow>
          <Select label="Program" required value={form.programId} onChange={(e) => setForm((f) => ({ ...f, programId: e.target.value }))} options={programOptions} placeholder="Select program…" error={errors.programId} />
          <FormRow cols={2}>
            <Select label="Year" value={form.year} onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))} options={yearOptions} />
            <Select label="Semester" value={form.semester} onChange={(e) => setForm((f) => ({ ...f, semester: e.target.value }))} options={semOptions} />
          </FormRow>
          <Select label="Term" value={form.termId} onChange={(e) => setForm((f) => ({ ...f, termId: e.target.value }))} options={termOptions} placeholder="Select term…" />
        </div>
      </Dialog>

      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Section" size="sm"
        footer={<div className="flex gap-2 justify-end"><Button variant="ghost" onClick={() => setDeleteId(null)}>Cancel</Button><Button variant="danger" onClick={() => { setSections((p) => p.filter((s) => s.id !== deleteId)); setDeleteId(null); }}>Delete</Button></div>}>
        <p className="text-sm text-slate-600">Delete this section? All related timetable and grade entries will be affected.</p>
      </Dialog>
    </div>
  );
}
