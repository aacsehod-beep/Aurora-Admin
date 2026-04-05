"use client";
import { useState, useMemo } from "react";
import { Plus, Pencil, Trash2, GitBranch } from "lucide-react";
import { PageHeader, SectionCard } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { Pagination } from "@/components/ui/Pagination";
import { Dialog } from "@/components/ui/Dialog";
import { Input, Select, FormRow } from "@/components/ui/Form";
import { MOCK_DEPARTMENTS, MOCK_SCHOOLS, MOCK_USERS } from "@/lib/constants";
import type { Department } from "@/lib/types";

const PAGE_SIZE = 8;
type FormState = { name: string; code: string; schoolId: string; hodId: string };
const emptyForm = (): FormState => ({ name: "", code: "", schoolId: "", hodId: "" });

export default function AdminDepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>(MOCK_DEPARTMENTS);
  const [search, setSearch] = useState("");
  const [filterSchool, setFilterSchool] = useState("");
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editTarget, setEditTarget] = useState<Department | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [errors, setErrors] = useState<Partial<FormState>>({});

  const hods = MOCK_USERS.filter((u) => u.role === "hod");
  const schoolOptions = MOCK_SCHOOLS.map((s) => ({ value: s.id, label: s.name }));
  const hodOptions = hods.map((h) => ({ value: h.id, label: h.name }));

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return departments.filter((d) =>
      (d.name.toLowerCase().includes(q) || d.code.toLowerCase().includes(q)) &&
      (!filterSchool || d.schoolId === filterSchool)
    );
  }, [departments, search, filterSchool]);

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openCreate = () => { setEditTarget(null); setForm(emptyForm()); setErrors({}); setDialogOpen(true); };
  const openEdit = (d: Department) => { setEditTarget(d); setForm({ name: d.name, code: d.code, schoolId: d.schoolId, hodId: d.hodId ?? "" }); setErrors({}); setDialogOpen(true); };

  const validate = () => {
    const e: Partial<FormState> = {};
    if (!form.name.trim()) e.name = "Required";
    if (!form.code.trim()) e.code = "Required";
    if (!form.schoolId) e.schoolId = "Required";
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    if (editTarget) {
      setDepartments((prev) => prev.map((d) => d.id === editTarget.id ? { ...d, ...form, code: form.code.toUpperCase() } : d));
    } else {
      setDepartments((prev) => [...prev, { id: `dept-${Date.now()}`, name: form.name.trim(), code: form.code.trim().toUpperCase(), schoolId: form.schoolId, hodId: form.hodId || undefined }]);
    }
    setDialogOpen(false);
  };

  const getSchoolName = (id: string) => MOCK_SCHOOLS.find((s) => s.id === id)?.name ?? "—";
  const getHodName = (id?: string) => hods.find((h) => h.id === id)?.name ?? "—";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Departments"
        subtitle="Manage academic departments across all schools"
        icon={<GitBranch className="w-5 h-5 text-indigo-600" />}
        action={<Button onClick={openCreate} size="sm"><Plus className="w-4 h-4 mr-1.5" />Add Department</Button>}
      />
      <SectionCard>
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search departments…" className="sm:w-64" />
          <select value={filterSchool} onChange={(e) => { setFilterSchool(e.target.value); setPage(1); }} className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200">
            <option value="">All Schools</option>
            {MOCK_SCHOOLS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <div className="ml-auto flex items-center text-xs text-slate-500"><span className="font-medium text-slate-700 mr-1">{filtered.length}</span>departments</div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                {["Department","Code","School","HOD",""].map((h,i) => <th key={i} className="text-left py-2.5 px-3 font-semibold text-slate-500 text-xs uppercase tracking-wide">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {paginated.length === 0 ? (
                <tr><td colSpan={5} className="py-12 text-center text-slate-400">No departments found</td></tr>
              ) : paginated.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50/60">
                  <td className="py-3 px-3 font-medium text-slate-800">{d.name}</td>
                  <td className="py-3 px-3"><Badge variant="info">{d.code}</Badge></td>
                  <td className="py-3 px-3 text-slate-600 text-xs">{getSchoolName(d.schoolId)}</td>
                  <td className="py-3 px-3 text-slate-600">{getHodName(d.hodId)}</td>
                  <td className="py-3 px-3">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => openEdit(d)} className="p-1.5 rounded hover:bg-indigo-50 text-slate-400 hover:text-indigo-600"><Pencil className="w-3.5 h-3.5" /></button>
                      <button onClick={() => setDeleteId(d.id)} className="p-1.5 rounded hover:bg-red-50 text-slate-400 hover:text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onPageChange={setPage} />
      </SectionCard>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title={editTarget ? "Edit Department" : "Add Department"} size="md"
        footer={<div className="flex gap-2 justify-end"><Button variant="ghost" onClick={() => setDialogOpen(false)}>Cancel</Button><Button onClick={handleSave}>{editTarget ? "Save Changes" : "Create"}</Button></div>}>
        <div className="space-y-4">
          <FormRow cols={2}>
            <Input label="Department Name" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} error={errors.name} placeholder="e.g. Computer Science" />
            <Input label="Code" required value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))} error={errors.code} placeholder="e.g. CSE" />
          </FormRow>
          <Select label="School" required value={form.schoolId} onChange={(e) => setForm((f) => ({ ...f, schoolId: e.target.value }))} options={schoolOptions} placeholder="Select school…" error={errors.schoolId} />
          <Select label="Assign HOD" value={form.hodId} onChange={(e) => setForm((f) => ({ ...f, hodId: e.target.value }))} options={hodOptions} placeholder="Select HOD…" />
        </div>
      </Dialog>

      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Department" size="sm"
        footer={<div className="flex gap-2 justify-end"><Button variant="ghost" onClick={() => setDeleteId(null)}>Cancel</Button><Button variant="danger" onClick={() => { setDepartments((p) => p.filter((d) => d.id !== deleteId)); setDeleteId(null); }}>Delete</Button></div>}>
        <p className="text-sm text-slate-600">Delete <strong>{departments.find((d) => d.id === deleteId)?.name}</strong>? This cannot be undone.</p>
      </Dialog>
    </div>
  );
}
