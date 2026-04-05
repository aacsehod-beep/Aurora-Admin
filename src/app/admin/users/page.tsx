"use client";
import { useState, useMemo } from "react";
import { Plus, Pencil, Trash2, Users, UserCheck } from "lucide-react";
import { PageHeader, SectionCard } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { Pagination } from "@/components/ui/Pagination";
import { Dialog } from "@/components/ui/Dialog";
import { Input, Select, FormRow, FormSection } from "@/components/ui/Form";
import { MOCK_USERS, MOCK_DEPARTMENTS, MOCK_PROGRAMS, MOCK_SECTIONS, MOCK_SCHOOLS, ROLE_CONFIG } from "@/lib/constants";
import type { User, Role } from "@/lib/types";

const PAGE_SIZE = 8;
type FormState = { name: string; email: string; role: Role; departmentId: string; schoolId: string; programId: string; sectionId: string; employeeId: string; enrollmentNo: string };
const emptyForm = (): FormState => ({ name: "", email: "", role: "student", departmentId: "", schoolId: "", programId: "", sectionId: "", employeeId: "", enrollmentNo: "" });

const ROLE_OPTIONS: { value: Role; label: string }[] = [
  { value: "admin", label: "Admin" },
  { value: "dean", label: "Dean" },
  { value: "hod", label: "HOD" },
  { value: "faculty", label: "Faculty" },
  { value: "student", label: "Student" },
];

const ROLE_BADGE_MAP: Record<Role, "danger" | "purple" | "info" | "success" | "warning"> = {
  admin: "danger",
  dean: "purple",
  hod: "info",
  faculty: "success",
  student: "warning",
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState<Role | "">("");
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editTarget, setEditTarget] = useState<User | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [errors, setErrors] = useState<Partial<FormState>>({});

  const deptOptions = MOCK_DEPARTMENTS.map((d) => ({ value: d.id, label: d.name }));
  const schoolOptions = MOCK_SCHOOLS.map((s) => ({ value: s.id, label: s.name }));
  const programOptions = MOCK_PROGRAMS.map((p) => ({ value: p.id, label: p.name }));
  const sectionOptions = MOCK_SECTIONS.map((s) => ({ value: s.id, label: `Section ${s.name} (${MOCK_PROGRAMS.find((p) => p.id === s.programId)?.code ?? ""} Sem ${s.semester})` }));

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return users.filter((u) =>
      (u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)) &&
      (!filterRole || u.role === filterRole)
    );
  }, [users, search, filterRole]);

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openCreate = () => { setEditTarget(null); setForm(emptyForm()); setErrors({}); setDialogOpen(true); };
  const openEdit = (u: User) => {
    setEditTarget(u);
    setForm({ name: u.name, email: u.email, role: u.role, departmentId: u.departmentId ?? "", schoolId: u.schoolId ?? "", programId: u.programId ?? "", sectionId: u.sectionId ?? "", employeeId: u.employeeId ?? "", enrollmentNo: u.enrollmentNo ?? "" });
    setErrors({});
    setDialogOpen(true);
  };

  const validate = () => {
    const e: Partial<FormState> = {};
    if (!form.name.trim()) e.name = "Required";
    if (!form.email.trim()) e.email = "Required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Invalid email";
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    const base = { name: form.name.trim(), email: form.email.trim(), role: form.role };
    const ext: Partial<User> = {};
    if (form.departmentId) ext.departmentId = form.departmentId;
    if (form.schoolId) ext.schoolId = form.schoolId;
    if (form.programId) ext.programId = form.programId;
    if (form.sectionId) ext.sectionId = form.sectionId;
    if (form.employeeId) ext.employeeId = form.employeeId;
    if (form.enrollmentNo) ext.enrollmentNo = form.enrollmentNo;
    if (editTarget) {
      setUsers((prev) => prev.map((u) => u.id === editTarget.id ? { ...u, ...base, ...ext } : u));
    } else {
      setUsers((prev) => [...prev, { id: `usr-${Date.now()}`, ...base, ...ext }]);
    }
    setDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        subtitle="Manage all university users and their role assignments"
        icon={<Users className="w-5 h-5 text-indigo-600" />}
        action={<Button onClick={openCreate} size="sm"><Plus className="w-4 h-4 mr-1.5" />Add User</Button>}
      />
      <SectionCard>
        <div className="flex flex-wrap gap-3 mb-4">
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search users…" className="sm:w-64" />
          <select value={filterRole} onChange={(e) => { setFilterRole(e.target.value as Role | ""); setPage(1); }} className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 outline-none focus:border-indigo-500">
            <option value="">All Roles</option>
            {ROLE_OPTIONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
          <div className="ml-auto flex items-center text-xs text-slate-500"><span className="font-medium text-slate-700 mr-1">{filtered.length}</span>users</div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                {["Name","Email","Role","Identifier",""].map((h,i) => <th key={i} className="text-left py-2.5 px-3 font-semibold text-slate-500 text-xs uppercase tracking-wide">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {paginated.length === 0 ? (
                <tr><td colSpan={5} className="py-12 text-center text-slate-400">No users found</td></tr>
              ) : paginated.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/60">
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-bold text-indigo-700">{u.name.charAt(0)}</div>
                      <span className="font-medium text-slate-800">{u.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-slate-500">{u.email}</td>
                  <td className="py-3 px-3"><Badge variant={ROLE_BADGE_MAP[u.role]}>{ROLE_CONFIG[u.role].label}</Badge></td>
                  <td className="py-3 px-3 text-slate-500 text-xs">{u.enrollmentNo ?? u.employeeId ?? "—"}</td>
                  <td className="py-3 px-3">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => openEdit(u)} className="p-1.5 rounded hover:bg-indigo-50 text-slate-400 hover:text-indigo-600"><Pencil className="w-3.5 h-3.5" /></button>
                      <button onClick={() => setDeleteId(u.id)} className="p-1.5 rounded hover:bg-red-50 text-slate-400 hover:text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onPageChange={setPage} />
      </SectionCard>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title={editTarget ? "Edit User" : "Add User"} size="lg"
        footer={<div className="flex gap-2 justify-end"><Button variant="ghost" onClick={() => setDialogOpen(false)}>Cancel</Button><Button onClick={handleSave}>{editTarget ? "Save Changes" : "Create User"}</Button></div>}>
        <div className="space-y-5">
          <FormSection title="Basic Info">
            <FormRow cols={2}>
              <Input label="Full Name" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} error={errors.name} placeholder="Dr. John Doe" />
              <Input label="Email" required value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} error={errors.email} placeholder="john@university.edu" type="email" />
            </FormRow>
            <Select label="Role" required value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as Role }))} options={ROLE_OPTIONS} />
          </FormSection>

          {(form.role === "dean") && (
            <FormSection title="School Assignment">
              <Select label="School" value={form.schoolId} onChange={(e) => setForm((f) => ({ ...f, schoolId: e.target.value }))} options={schoolOptions} placeholder="Select school…" />
            </FormSection>
          )}

          {(form.role === "hod" || form.role === "faculty") && (
            <FormSection title="Department Assignment">
              <Select label="Department" value={form.departmentId} onChange={(e) => setForm((f) => ({ ...f, departmentId: e.target.value }))} options={deptOptions} placeholder="Select department…" />
              {form.role === "faculty" && <Input label="Employee ID" value={form.employeeId} onChange={(e) => setForm((f) => ({ ...f, employeeId: e.target.value }))} placeholder="FAC001" />}
            </FormSection>
          )}

          {form.role === "student" && (
            <FormSection title="Enrollment Info">
              <FormRow cols={2}>
                <Select label="Program" value={form.programId} onChange={(e) => setForm((f) => ({ ...f, programId: e.target.value }))} options={programOptions} placeholder="Select program…" />
                <Select label="Section" value={form.sectionId} onChange={(e) => setForm((f) => ({ ...f, sectionId: e.target.value }))} options={sectionOptions} placeholder="Select section…" />
              </FormRow>
              <Input label="Enrollment No." value={form.enrollmentNo} onChange={(e) => setForm((f) => ({ ...f, enrollmentNo: e.target.value }))} placeholder="2024CS001" />
            </FormSection>
          )}
        </div>
      </Dialog>

      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)} title="Delete User" size="sm"
        footer={<div className="flex gap-2 justify-end"><Button variant="ghost" onClick={() => setDeleteId(null)}>Cancel</Button><Button variant="danger" onClick={() => { setUsers((p) => p.filter((u) => u.id !== deleteId)); setDeleteId(null); }}>Delete</Button></div>}>
        <p className="text-sm text-slate-600">Delete <strong>{users.find((u) => u.id === deleteId)?.name}</strong>? This cannot be undone.</p>
      </Dialog>
    </div>
  );
}
