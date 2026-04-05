"use client";
import { useState } from "react";
import { Plus, Pencil, CheckCircle2, CalendarDays } from "lucide-react";
import { PageHeader, SectionCard } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Dialog } from "@/components/ui/Dialog";
import { Input, FormRow } from "@/components/ui/Form";
import { MOCK_ACADEMIC_YEAR } from "@/lib/constants";
import type { AcademicYear } from "@/lib/types";

type FormState = { label: string; startDate: string; endDate: string };
const emptyForm = (): FormState => ({ label: "", startDate: "", endDate: "" });

export default function AdminAcademicYearsPage() {
  const [years, setYears] = useState<AcademicYear[]>([MOCK_ACADEMIC_YEAR]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<AcademicYear | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [errors, setErrors] = useState<Partial<FormState>>({});

  const openCreate = () => { setEditTarget(null); setForm(emptyForm()); setErrors({}); setDialogOpen(true); };
  const openEdit = (y: AcademicYear) => { setEditTarget(y); setForm({ label: y.label, startDate: y.startDate, endDate: y.endDate }); setErrors({}); setDialogOpen(true); };

  const validate = () => {
    const e: Partial<FormState> = {};
    if (!form.label.trim()) e.label = "Required";
    if (!form.startDate) e.startDate = "Required";
    if (!form.endDate) e.endDate = "Required";
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    if (editTarget) {
      setYears((prev) => prev.map((y) => y.id === editTarget.id ? { ...y, ...form } : y));
    } else {
      setYears((prev) => [...prev, { id: `ay-${Date.now()}`, label: form.label, startDate: form.startDate, endDate: form.endDate, isActive: false }]);
    }
    setDialogOpen(false);
  };

  const setActive = (id: string) => setYears((prev) => prev.map((y) => ({ ...y, isActive: y.id === id })));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Academic Years"
        subtitle="Manage academic years and set the active year"
        icon={<CalendarDays className="w-5 h-5 text-indigo-600" />}
        action={<Button onClick={openCreate} size="sm"><Plus className="w-4 h-4 mr-1.5" />Add Year</Button>}
      />
      <SectionCard>
        <div className="space-y-3">
          {years.map((y) => (
            <div key={y.id} className={`flex items-center justify-between p-4 rounded-xl border ${y.isActive ? "border-indigo-200 bg-indigo-50/40" : "border-slate-100 bg-white"}`}>
              <div className="flex items-center gap-3">
                {y.isActive && <CheckCircle2 className="w-5 h-5 text-indigo-600" />}
                <div>
                  <p className="font-semibold text-slate-800">{y.label}</p>
                  <p className="text-xs text-slate-500">{y.startDate} → {y.endDate}</p>
                </div>
                {y.isActive && <Badge variant="success">Active</Badge>}
              </div>
              <div className="flex gap-2">
                {!y.isActive && <Button size="sm" variant="outline" onClick={() => setActive(y.id)}>Set Active</Button>}
                <Button size="sm" variant="ghost" onClick={() => openEdit(y)}><Pencil className="w-3.5 h-3.5" /></Button>
              </div>
            </div>
          ))}
          {years.length === 0 && <p className="py-8 text-center text-slate-400 text-sm">No academic years configured</p>}
        </div>
      </SectionCard>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title={editTarget ? "Edit Academic Year" : "Add Academic Year"} size="md"
        footer={<div className="flex gap-2 justify-end"><Button variant="ghost" onClick={() => setDialogOpen(false)}>Cancel</Button><Button onClick={handleSave}>{editTarget ? "Save" : "Create"}</Button></div>}>
        <div className="space-y-4">
          <Input label="Year Label" required value={form.label} onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))} error={errors.label} placeholder="e.g. 2025–2026" />
          <FormRow cols={2}>
            <Input label="Start Date" required type="date" value={form.startDate} onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))} error={errors.startDate} />
            <Input label="End Date" required type="date" value={form.endDate} onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))} error={errors.endDate} />
          </FormRow>
        </div>
      </Dialog>
    </div>
  );
}
