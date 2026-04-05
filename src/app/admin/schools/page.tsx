"use client";
import { useState, useMemo } from "react";
import { Plus, Pencil, Trash2, Building2 } from "lucide-react";
import { PageHeader, SectionCard } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { Pagination } from "@/components/ui/Pagination";
import { Dialog } from "@/components/ui/Dialog";
import { Input, Select, FormRow, FormSection } from "@/components/ui/Form";
import { MOCK_SCHOOLS, MOCK_USERS } from "@/lib/constants";
import type { School } from "@/lib/types";

const PAGE_SIZE = 8;
type FormState = { name: string; code: string; deanId: string };
const emptyForm = (): FormState => ({ name: "", code: "", deanId: "" });

export default function AdminSchoolsPage() {
  const [schools, setSchools] = useState<School[]>(MOCK_SCHOOLS);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editTarget, setEditTarget] = useState<School | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [errors, setErrors] = useState<Partial<FormState>>({});

  const deans = MOCK_USERS.filter((u) => u.role === "dean");
  const deanOptions = deans.map((d) => ({ value: d.id, label: d.name }));

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return schools.filter((s) => s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q));
  }, [schools, search]);

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openCreate = () => { setEditTarget(null); setForm(emptyForm()); setErrors({}); setDialogOpen(true); };
  const openEdit = (s: School) => { setEditTarget(s); setForm({ name: s.name, code: s.code, deanId: s.deanId ?? "" }); setErrors({}); setDialogOpen(true); };

  const validate = () => {
    const e: Partial<FormState> = {};
    if (!form.name.trim()) e.name = "Required";
    if (!form.code.trim()) e.code = "Required";
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    if (editTarget) {
      setSchools((prev) => prev.map((s) => s.id === editTarget.id ? { ...s, ...form, code: form.code.toUpperCase() } : s));
    } else {
      setSchools((prev) => [...prev, { id: `sch-${Date.now()}`, name: form.name.trim(), code: form.code.trim().toUpperCase(), deanId: form.deanId || undefined }]);
    }
    setDialogOpen(false);
  };

  const getDeanName = (id?: string) => deans.find((d) => d.id === id)?.name ?? "—";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Schools"
        subtitle="Manage university schools and their assigned deans"
        icon={<Building2 className="w-5 h-5 text-indigo-600" />}
        action={<Button onClick={openCreate} size="sm"><Plus className="w-4 h-4 mr-1.5" />Add School</Button>}
      />
      <SectionCard>
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search schools…" className="sm:w-72" />
          <div className="ml-auto flex items-center text-xs text-slate-500"><span className="font-medium text-slate-700 mr-1">{filtered.length}</span>schools</div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                {["School Name","Code","Dean",""].map((h,i) => <th key={i} className="text-left py-2.5 px-3 font-semibold text-slate-500 text-xs uppercase tracking-wide">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {paginated.length === 0 ? (
                <tr><td colSpan={4} className="py-12 text-center text-slate-400">No schools found</td></tr>
              ) : paginated.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/60">
                  <td className="py-3 px-3 font-medium text-slate-800">{s.name}</td>
                  <td className="py-3 px-3"><Badge variant="info">{s.code}</Badge></td>
                  <td className="py-3 px-3 text-slate-600">{getDeanName(s.deanId)}</td>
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

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title={editTarget ? "Edit School" : "Add School"} subtitle={editTarget ? "Update school details" : "Create a new school"} size="md"
        footer={<div className="flex gap-2 justify-end"><Button variant="ghost" onClick={() => setDialogOpen(false)}>Cancel</Button><Button onClick={handleSave}>{editTarget ? "Save Changes" : "Create"}</Button></div>}>
        <div className="space-y-4">
          <FormRow cols={2}>
            <Input label="School Name" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} error={errors.name} placeholder="e.g. School of Engineering" />
            <Input label="Code" required value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))} error={errors.code} placeholder="e.g. SOE" />
          </FormRow>
          <Select label="Assign Dean" value={form.deanId} onChange={(e) => setForm((f) => ({ ...f, deanId: e.target.value }))} options={deanOptions} placeholder="Select dean…" />
        </div>
      </Dialog>

      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)} title="Delete School" size="sm"
        footer={<div className="flex gap-2 justify-end"><Button variant="ghost" onClick={() => setDeleteId(null)}>Cancel</Button><Button variant="danger" onClick={() => { setSchools((p) => p.filter((s) => s.id !== deleteId)); setDeleteId(null); }}>Delete</Button></div>}>
        <p className="text-sm text-slate-600">Are you sure you want to delete <strong>{schools.find((s) => s.id === deleteId)?.name}</strong>? This cannot be undone.</p>
      </Dialog>
    </div>
  );
}
