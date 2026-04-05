"use client";
import { useState } from "react";
import { Plus, Pencil, Calendar, ChevronDown, ChevronUp } from "lucide-react";
import { PageHeader, SectionCard } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Dialog } from "@/components/ui/Dialog";
import { Input, Select, FormRow } from "@/components/ui/Form";
import { MOCK_TERMS, MOCK_ACADEMIC_YEAR } from "@/lib/constants";
import type { Term } from "@/lib/types";

type FormState = { label: string; termNumber: string; startDate: string; endDate: string; status: string; currentWeek: string };
const emptyForm = (): FormState => ({ label: "", termNumber: "1", startDate: "", endDate: "", status: "upcoming", currentWeek: "0" });

const STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "upcoming", label: "Upcoming" },
  { value: "completed", label: "Completed" },
];

const STATUS_BADGE: Record<string, "success" | "info" | "neutral"> = {
  active: "success",
  upcoming: "info",
  completed: "neutral",
};

export default function AdminTermsPage() {
  const [terms, setTerms] = useState<Term[]>(MOCK_TERMS);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Term | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [errors, setErrors] = useState<Partial<FormState>>({});
  const [expanded, setExpanded] = useState<string | null>(null);

  const openCreate = () => { setEditTarget(null); setForm(emptyForm()); setErrors({}); setDialogOpen(true); };
  const openEdit = (t: Term) => { setEditTarget(t); setForm({ label: t.label, termNumber: String(t.termNumber), startDate: t.startDate, endDate: t.endDate, status: t.status, currentWeek: String(t.currentWeek ?? 0) }); setErrors({}); setDialogOpen(true); };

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
      setTerms((prev) => prev.map((t) => t.id === editTarget.id ? { ...t, label: form.label, termNumber: Number(form.termNumber), startDate: form.startDate, endDate: form.endDate, status: form.status as Term["status"], currentWeek: Number(form.currentWeek) } : t));
    } else {
      setTerms((prev) => [...prev, { id: `term-${Date.now()}`, academicYearId: MOCK_ACADEMIC_YEAR.id, label: form.label, termNumber: Number(form.termNumber), startDate: form.startDate, endDate: form.endDate, status: form.status as Term["status"], currentWeek: Number(form.currentWeek) }]);
    }
    setDialogOpen(false);
  };

  const WEEKS = Array.from({ length: 10 }, (_, i) => i + 1);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Terms & Calendar"
        subtitle="Configure academic terms and week-by-week schedule"
        icon={<Calendar className="w-5 h-5 text-indigo-600" />}
        action={<Button onClick={openCreate} size="sm"><Plus className="w-4 h-4 mr-1.5" />Add Term</Button>}
      />

      <div className="space-y-4">
        {terms.map((t) => (
          <SectionCard key={t.id}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm">{t.termNumber}</div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-slate-800">{t.label}</p>
                    <Badge variant={STATUS_BADGE[t.status]}>{t.status}</Badge>
                    {t.status === "active" && <Badge variant="warning">Week {t.currentWeek}</Badge>}
                  </div>
                  <p className="text-xs text-slate-500">{t.startDate} → {t.endDate}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={() => openEdit(t)}><Pencil className="w-3.5 h-3.5" /></Button>
                <Button size="sm" variant="ghost" onClick={() => setExpanded(expanded === t.id ? null : t.id)}>
                  {expanded === t.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </Button>
              </div>
            </div>

            {expanded === t.id && (
              <div className="mt-4 pt-4 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Week Schedule</p>
                <div className="grid grid-cols-5 gap-2">
                  {WEEKS.map((w) => (
                    <div key={w} className={`p-3 rounded-lg border text-center ${w === t.currentWeek ? "bg-indigo-600 text-white border-indigo-600" : w < (t.currentWeek ?? 0) ? "bg-slate-100 border-slate-200 text-slate-500" : "bg-white border-slate-200 text-slate-600"}`}>
                      <div className="text-xs font-semibold">W{w}</div>
                      <div className="text-xs mt-0.5 opacity-70">{w === 10 ? "Exam" : "Active"}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </SectionCard>
        ))}
      </div>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title={editTarget ? "Edit Term" : "Add Term"} size="md"
        footer={<div className="flex gap-2 justify-end"><Button variant="ghost" onClick={() => setDialogOpen(false)}>Cancel</Button><Button onClick={handleSave}>{editTarget ? "Save" : "Create"}</Button></div>}>
        <div className="space-y-4">
          <FormRow cols={2}>
            <Input label="Term Label" required value={form.label} onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))} error={errors.label} placeholder="e.g. Term 1" />
            <Input label="Term Number" type="number" value={form.termNumber} onChange={(e) => setForm((f) => ({ ...f, termNumber: e.target.value }))} />
          </FormRow>
          <FormRow cols={2}>
            <Input label="Start Date" required type="date" value={form.startDate} onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))} error={errors.startDate} />
            <Input label="End Date" required type="date" value={form.endDate} onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))} error={errors.endDate} />
          </FormRow>
          <FormRow cols={2}>
            <Select label="Status" value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} options={STATUS_OPTIONS} />
            <Input label="Current Week" type="number" value={form.currentWeek} onChange={(e) => setForm((f) => ({ ...f, currentWeek: e.target.value }))} hint="0 if not started" />
          </FormRow>
        </div>
      </Dialog>
    </div>
  );
}
