"use client";
import { useState, useMemo } from "react";
import { Plus, Pencil, Trash2, BookOpen } from "lucide-react";
import { PageHeader, SectionCard } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { Pagination } from "@/components/ui/Pagination";
import { Dialog } from "@/components/ui/Dialog";
import { Input, Select, FormRow } from "@/components/ui/Form";
import { MOCK_PROGRAMS, MOCK_DEPARTMENTS, MOCK_SCHOOLS } from "@/lib/constants";
import type { Program } from "@/lib/types";

const PAGE_SIZE = 8;
type FormState = { name: string; code: string; departmentId: string; duration: string; type: string };
const emptyForm = (): FormState => ({ name: "", code: "", departmentId: "", duration: "4", type: "undergraduate" });

const TYPE_OPTIONS = [
  { value: "undergraduate", label: "Undergraduate" },
  { value: "postgraduate", label: "Postgraduate" },
  { value: "diploma", label: "Diploma" },
  { value: "certificate", label: "Certificate" },
];
const DURATION_OPTIONS = [1,2,3,4,5].map((n) => ({ value: String(n), label: `${n} Year${n>1?"s":""}` }));

export default function AdminProgramsPage() {
  const [programs, setPrograms] = useState<Program[]>(MOCK_PROGRAMS);
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState("");
  const [filterType, setFilterType] = useState("");
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editTarget, setEditTarget] = useState<Program | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [errors, setErrors] = useState<Partial<FormState>>({});

  const deptOptions = MOCK_DEPARTMENTS.map((d) => ({ value: d.id, label: d.name }));

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return programs.filter((p) =>
      (p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q)) &&
      (!filterDept || p.departmentId === filterDept) &&
      (!filterType || p.type === filterType)
    );
  }, [programs, search, filterDept, filterType]);

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openCreate = () => { setEditTarget(null); setForm(emptyForm()); setErrors({}); setDialogOpen(true); };
  const openEdit = (p: Program) => { setEditTarget(p); setForm({ name: p.name, code: p.code, departmentId: p.departmentId, duration: String(p.duration), type: p.type }); setErrors({}); setDialogOpen(true); };

  const validate = () => {
    const e: Partial<FormState> = {};
    if (!form.name.trim()) e.name = "Required";
    if (!form.code.trim()) e.code = "Required";
    if (!form.departmentId) e.departmentId = "Required";
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    if (editTarget) {
      setPrograms((prev) => prev.map((p) => p.id === editTarget.id ? { ...p, name: form.name, code: form.code.toUpperCase(), departmentId: form.departmentId, duration: Number(form.duration), type: form.type as Program["type"] } : p));
    } else {
      setPrograms((prev) => [...prev, { id: `prog-${Date.now()}`, name: form.name.trim(), code: form.code.trim().toUpperCase(), departmentId: form.departmentId, duration: Number(form.duration), type: form.type as Program["type"] }]);
    }
    setDialogOpen(false);
  };

  const getDeptName = (id: string) => MOCK_DEPARTMENTS.find((d) => d.id === id)?.name ?? "—";
  const getSchoolForDept = (deptId: string) => {
    const dept = MOCK_DEPARTMENTS.find((d) => d.id === deptId);
    return dept ? MOCK_SCHOOLS.find((s) => s.id === dept.schoolId)?.code ?? "—" : "—";
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Programs"
        subtitle="Manage academic programs offered by departments"
        icon={<BookOpen className="w-5 h-5 text-indigo-600" />}
        action={<Button onClick={openCreate} size="sm"><Plus className="w-4 h-4 mr-1.5" />Add Program</Button>}
      />
      <SectionCard>
        <div className="flex flex-wrap gap-3 mb-4">
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search programs…" className="sm:w-60" />
          <select value={filterDept} onChange={(e) => { setFilterDept(e.target.value); setPage(1); }} className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 outline-none focus:border-indigo-500">
            <option value="">All Departments</option>
            {MOCK_DEPARTMENTS.map((d) => <option key={d.id} value={d.id}>{d.code}</option>)}
          </select>
          <select value={filterType} onChange={(e) => { setFilterType(e.target.value); setPage(1); }} className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 outline-none focus:border-indigo-500">
            <option value="">All Types</option>
            {TYPE_OPTIONS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <div className="ml-auto flex items-center text-xs text-slate-500"><span className="font-medium text-slate-700 mr-1">{filtered.length}</span>programs</div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                {["Program","Code","Dept","School","Type","Duration",""].map((h,i) => <th key={i} className="text-left py-2.5 px-3 font-semibold text-slate-500 text-xs uppercase tracking-wide">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {paginated.length === 0 ? (
                <tr><td colSpan={7} className="py-12 text-center text-slate-400">No programs found</td></tr>
              ) : paginated.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/60">
                  <td className="py-3 px-3 font-medium text-slate-800">{p.name}</td>
                  <td className="py-3 px-3"><Badge variant="purple">{p.code}</Badge></td>
                  <td className="py-3 px-3 text-slate-600 text-xs">{getDeptName(p.departmentId)}</td>
                  <td className="py-3 px-3"><Badge variant="neutral">{getSchoolForDept(p.departmentId)}</Badge></td>
                  <td className="py-3 px-3"><Badge variant={p.type === "undergraduate" ? "info" : "success"}>{p.type}</Badge></td>
                  <td className="py-3 px-3 text-slate-500">{p.duration}yr</td>
                  <td className="py-3 px-3">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => openEdit(p)} className="p-1.5 rounded hover:bg-indigo-50 text-slate-400 hover:text-indigo-600"><Pencil className="w-3.5 h-3.5" /></button>
                      <button onClick={() => setDeleteId(p.id)} className="p-1.5 rounded hover:bg-red-50 text-slate-400 hover:text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onPageChange={setPage} />
      </SectionCard>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title={editTarget ? "Edit Program" : "Add Program"} size="md"
        footer={<div className="flex gap-2 justify-end"><Button variant="ghost" onClick={() => setDialogOpen(false)}>Cancel</Button><Button onClick={handleSave}>{editTarget ? "Save Changes" : "Create"}</Button></div>}>
        <div className="space-y-4">
          <FormRow cols={2}>
            <Input label="Program Name" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} error={errors.name} placeholder="e.g. B.Tech Computer Science" />
            <Input label="Code" required value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))} error={errors.code} placeholder="e.g. BTCS" />
          </FormRow>
          <Select label="Department" required value={form.departmentId} onChange={(e) => setForm((f) => ({ ...f, departmentId: e.target.value }))} options={deptOptions} placeholder="Select department…" error={errors.departmentId} />
          <FormRow cols={2}>
            <Select label="Type" value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))} options={TYPE_OPTIONS} />
            <Select label="Duration" value={form.duration} onChange={(e) => setForm((f) => ({ ...f, duration: e.target.value }))} options={DURATION_OPTIONS} />
          </FormRow>
        </div>
      </Dialog>

      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Program" size="sm"
        footer={<div className="flex gap-2 justify-end"><Button variant="ghost" onClick={() => setDeleteId(null)}>Cancel</Button><Button variant="danger" onClick={() => { setPrograms((p) => p.filter((pr) => pr.id !== deleteId)); setDeleteId(null); }}>Delete</Button></div>}>
        <p className="text-sm text-slate-600">Delete <strong>{programs.find((p) => p.id === deleteId)?.name}</strong>? This cannot be undone.</p>
      </Dialog>
    </div>
  );
}
