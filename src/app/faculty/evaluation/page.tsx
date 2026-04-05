"use client";

import { useState, useMemo } from "react";
import { Save, Send, Check, AlertTriangle, ChevronDown, ChevronUp, Eye } from "lucide-react";
import { SectionCard } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Dialog } from "@/components/ui/Dialog";
import { ProgressBar } from "@/components/ui/ProgressBar";
import {
  FACULTY_ASSESSMENTS,
  FACULTY_SUBMISSIONS,
  CURRENT_WEEK,
} from "@/lib/mock-faculty";
import type { FacultyAssessment, FacultySubmission, AssessmentStatus, SubmissionStatus } from "@/lib/mock-faculty";
import { cn } from "@/lib/utils";

// ─── Types ──────────────────────────────────────────────────────────────────
interface EvalRow extends FacultySubmission {
  draftMarks: string;
  draftRemarks: string;
  isDirty: boolean;
}

// ─── Helpers ────────────────────────────────────────────────────────────────
function assessStatusBadge(s: AssessmentStatus) {
  if (s === "draft")            return <Badge variant="neutral" size="sm">Draft</Badge>;
  if (s === "pending_approval") return <Badge variant="warning" size="sm" dot>Pending Approval</Badge>;
  if (s === "approved")         return <Badge variant="info"    size="sm" dot>Approved</Badge>;
  if (s === "evaluated")        return <Badge variant="purple"  size="sm" dot>Evaluated</Badge>;
  if (s === "published")        return <Badge variant="success" size="sm" dot>Published</Badge>;
  return null;
}

// ─── Component ──────────────────────────────────────────────────────────────
export default function FacultyEvaluationPage() {
  // Evaluable assessments: approved, evaluated, or published
  const evaluableAssessments = FACULTY_ASSESSMENTS.filter(
    (a) => a.status === "approved" || a.status === "evaluated" || a.status === "published"
  );

  const [selectedId, setSelectedId]     = useState(evaluableAssessments[0]?.id ?? "");
  const [assessments, setAssessments]   = useState(FACULTY_ASSESSMENTS);
  const [submissions, setSubmissions]   = useState(FACULTY_SUBMISSIONS);

  // Build eval rows for selected assessment
  const [evalRows, setEvalRows] = useState<Record<string, EvalRow>>({});

  const selected = assessments.find((a) => a.id === selectedId) ?? null;

  // ── When selected changes, rebuild eval rows ──
  const rows = useMemo<EvalRow[]>(() => {
    if (!selected) return [];
    const subs = submissions.filter((s) => s.assessmentId === selected.id);
    return subs.map((s) => ({
      ...s,
      draftMarks:   evalRows[s.id]?.draftMarks   ?? (s.marksObtained !== null ? String(s.marksObtained) : ""),
      draftRemarks: evalRows[s.id]?.draftRemarks ?? (s.remarks ?? ""),
      isDirty:      evalRows[s.id]?.isDirty ?? false,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, submissions]);

  function updateRow(id: string, field: "draftMarks" | "draftRemarks", val: string) {
    setEvalRows((prev) => ({
      ...prev,
      [id]: {
        ...(prev[id] ?? rows.find((r) => r.id === id)!),
        [field]: val,
        isDirty: true,
      },
    }));
  }

  function getRow(id: string): EvalRow {
    return evalRows[id] ?? rows.find((r) => r.id === id)!;
  }

  // ── Save single row ──
  function saveRow(id: string) {
    const r = getRow(id);
    const marks = Number(r.draftMarks);
    if (r.draftMarks === "" || isNaN(marks)) return;
    setSubmissions((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              marksObtained: marks,
              remarks: r.draftRemarks || null,
              status: "evaluated" as SubmissionStatus,
              isPublished: false,
            }
          : s
      )
    );
    setEvalRows((prev) => ({ ...prev, [id]: { ...r, isDirty: false } }));
  }

  // ── Save all rows ──
  function saveAll() {
    rows.forEach((r) => {
      if (r.draftMarks !== "" && !isNaN(Number(r.draftMarks))) saveRow(r.id);
    });
    // Update assessment status to evaluated if all graded
    const subs = submissions.filter((s) => s.assessmentId === selectedId);
    const allDone = subs.every((s) => s.marksObtained !== null || s.status === "missing");
    if (allDone && selected && selected.status !== "published") {
      setAssessments((prev) =>
        prev.map((a) =>
          a.id === selectedId ? { ...a, status: "evaluated", evaluatedCount: subs.filter((s) => s.marksObtained !== null).length } : a
        )
      );
    }
  }

  // ── Publish ──
  const [publishConfirm, setPublishConfirm] = useState(false);

  function handlePublish() {
    const today = new Date().toISOString().split("T")[0];
    setSubmissions((prev) =>
      prev.map((s) =>
        s.assessmentId === selectedId && s.status === "evaluated"
          ? { ...s, isPublished: true, status: "published" as SubmissionStatus }
          : s
      )
    );
    setAssessments((prev) =>
      prev.map((a) =>
        a.id === selectedId
          ? { ...a, status: "published" as AssessmentStatus, publishedAt: today }
          : a
      )
    );
    setPublishConfirm(false);
  }

  // ── Stats ──
  const evalStats = useMemo(() => {
    if (!selected) return { total: 0, evaluated: 0, published: 0, missing: 0, pending: 0 };
    const subs = submissions.filter((s) => s.assessmentId === selected.id);
    return {
      total:     subs.length,
      evaluated: subs.filter((s) => s.status === "evaluated").length,
      published: subs.filter((s) => s.status === "published").length,
      missing:   subs.filter((s) => s.status === "missing").length,
      pending:   subs.filter((s) => s.status === "submitted" || s.status === "late").length,
    };
  }, [selected, submissions]);

  // ── Workflow stage ──
  const stage: AssessmentStatus = selected?.status ?? "draft";
  const canPublish = stage === "evaluated" || (stage === "published");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Evaluation</h1>
        <p className="text-sm text-slate-500 mt-0.5">Enter marks, add remarks, and publish results for your assessments.</p>
      </div>

      {/* Workflow banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Assessment Workflow</p>
        <div className="flex items-center gap-0">
          {[
            { label: "Draft",    key: "draft" },
            { label: "Approved", key: "approved" },
            { label: "Evaluated",key: "evaluated" },
            { label: "Published",key: "published" },
          ].map((step, i) => {
            const stages: AssessmentStatus[] = ["draft", "approved", "evaluated", "published"];
            const idx   = stages.indexOf(stage);
            const stIdx = stages.indexOf(step.key as AssessmentStatus);
            const done  = stIdx < idx;
            const active = stIdx === idx;
            return (
              <div key={step.key} className="flex items-center">
                {i > 0 && (
                  <div className={cn("h-0.5 w-8 shrink-0", done || active ? "bg-indigo-400" : "bg-slate-200")} />
                )}
                <div className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border",
                  active  ? "bg-indigo-600 text-white border-indigo-600" :
                  done    ? "bg-emerald-50 text-emerald-700 border-emerald-300" :
                            "bg-slate-50 text-slate-400 border-slate-200"
                )}>
                  {done && <Check size={11} />}
                  {step.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Assessment selector */}
      <SectionCard title="Select Assessment" subtitle="Choose an approved or evaluated assessment to grade">
        <div className="space-y-2">
          {evaluableAssessments.length === 0 ? (
            <p className="text-sm text-slate-400 py-4 text-center">No assessments ready for evaluation. Assessments must be approved by HOD first.</p>
          ) : (
            evaluableAssessments.map((a) => {
              const subs = submissions.filter((s) => s.assessmentId === a.id);
              const graded = subs.filter((s) => s.marksObtained !== null).length;
              const isSelected = a.id === selectedId;
              return (
                <button
                  key={a.id}
                  onClick={() => { setSelectedId(a.id); setEvalRows({}); }}
                  className={cn(
                    "w-full text-left border rounded-xl p-4 transition-colors",
                    isSelected ? "border-indigo-400 bg-indigo-50" : "border-slate-200 hover:border-slate-300 bg-white"
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={cn("text-sm font-semibold", isSelected ? "text-indigo-800" : "text-slate-800")}>{a.title}</span>
                        {assessStatusBadge(a.status)}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">{a.subjectCode} · Week {a.weekNumber === 11 ? "Assessment Week" : a.weekNumber} · {a.maxMarks} marks</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-semibold text-slate-700">{graded}/{subs.length}</div>
                      <div className="text-xs text-slate-400">graded</div>
                    </div>
                  </div>
                  <div className="mt-2">
                    <ProgressBar
                      value={graded}
                      max={subs.length || 1}
                      color={graded === subs.length ? "green" : "indigo"}
                      size="sm"
                    />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </SectionCard>

      {/* Grading table */}
      {selected && (
        <>
          {/* Stats strip */}
          <div className="grid grid-cols-4 gap-3">
            {[
              { label: "Total",     value: evalStats.total,     color: "border-slate-200 bg-slate-50" },
              { label: "To Grade",  value: evalStats.pending,   color: "border-amber-200 bg-amber-50 text-amber-700" },
              { label: "Graded",    value: evalStats.evaluated, color: "border-purple-200 bg-purple-50 text-purple-700" },
              { label: "Published", value: evalStats.published, color: "border-emerald-200 bg-emerald-50 text-emerald-700" },
            ].map((c) => (
              <div key={c.label} className={`border rounded-xl p-3 text-center ${c.color}`}>
                <div className="text-xl font-bold">{c.value}</div>
                <div className="text-xs mt-0.5 font-medium">{c.label}</div>
              </div>
            ))}
          </div>

          <SectionCard
            title={selected.title}
            subtitle={`${selected.subjectCode} · Max: ${selected.maxMarks} marks · Weightage: ${selected.weightage}%`}
            action={
              <div className="flex items-center gap-2">
                <button
                  onClick={saveAll}
                  className="flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <Save size={12} /> Save All
                </button>
                {canPublish && stage !== "published" && (
                  <button
                    onClick={() => setPublishConfirm(true)}
                    className="flex items-center gap-1.5 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <Send size={12} /> Publish Results
                  </button>
                )}
                {stage === "published" && (
                  <span className="flex items-center gap-1 text-xs text-emerald-700">
                    <Check size={12} /> Published {selected.publishedAt}
                  </span>
                )}
              </div>
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="text-left font-medium text-slate-500 pb-2 pr-4">#</th>
                    <th className="text-left font-medium text-slate-500 pb-2 pr-4">Student</th>
                    <th className="text-center font-medium text-slate-500 pb-2 px-2">Section</th>
                    <th className="text-center font-medium text-slate-500 pb-2 px-2">Submitted</th>
                    <th className="text-center font-medium text-slate-500 pb-2 px-2">Status</th>
                    <th className="text-center font-medium text-slate-500 pb-2 px-2 min-w-28">
                      Marks <span className="text-slate-400 font-normal">/ {selected.maxMarks}</span>
                    </th>
                    <th className="text-left font-medium text-slate-500 pb-2 px-2 min-w-40">Remarks</th>
                    <th className="text-center font-medium text-slate-500 pb-2 pl-2">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {rows.map((r, i) => {
                    const row = getRow(r.id);
                    const saved = r.marksObtained !== null && !row.isDirty;
                    const isPublished = r.isPublished || stage === "published";
                    const isMissing = r.status === "missing";
                    return (
                      <tr
                        key={r.id}
                        className={cn(
                          "transition-colors",
                          isMissing   ? "bg-red-50/30 opacity-60" :
                          isPublished ? "bg-emerald-50/20" :
                          saved       ? "bg-purple-50/20" :
                          "hover:bg-slate-50"
                        )}
                      >
                        <td className="py-2.5 pr-4 text-xs text-slate-400">{i + 1}</td>
                        <td className="py-2.5 pr-4">
                          <div className="font-medium text-slate-800">{r.studentName}</div>
                          <div className="text-xs text-slate-400">{r.enrollmentNo}</div>
                        </td>
                        <td className="py-2.5 px-2 text-center text-xs text-slate-600">{r.sectionName}</td>
                        <td className="py-2.5 px-2 text-center text-xs text-slate-500">
                          {r.submittedAt
                            ? <span className="flex flex-col items-center">
                                <span>{r.submittedAt.split(" ")[0]}</span>
                                {r.isLate && <Badge variant="warning" size="sm" className="mt-0.5">Late</Badge>}
                              </span>
                            : <span className="text-slate-300 italic">—</span>
                          }
                        </td>
                        <td className="py-2.5 px-2 text-center">
                          {isPublished
                            ? <Badge variant="success" size="sm" dot>Published</Badge>
                            : saved
                            ? <Badge variant="purple" size="sm" dot>Graded</Badge>
                            : isMissing
                            ? <Badge variant="danger" size="sm">Missing</Badge>
                            : <Badge variant="neutral" size="sm">Pending</Badge>
                          }
                        </td>
                        <td className="py-2.5 px-2">
                          {!isMissing ? (
                            <input
                              type="number"
                              min="0"
                              max={selected.maxMarks}
                              disabled={isPublished}
                              value={getRow(r.id).draftMarks}
                              onChange={(e) => updateRow(r.id, "draftMarks", e.target.value)}
                              className={cn(
                                "w-20 text-center text-sm border rounded-lg px-2 py-1 outline-none transition-colors",
                                isPublished
                                  ? "border-transparent bg-transparent text-slate-700 font-medium cursor-default"
                                  : "border-slate-200 bg-white focus:border-indigo-400 focus:ring-1 focus:ring-indigo-200",
                                row.isDirty && "border-indigo-400 bg-indigo-50"
                              )}
                              placeholder="0"
                            />
                          ) : (
                            <span className="text-slate-300 text-xs">—</span>
                          )}
                        </td>
                        <td className="py-2.5 px-2 min-w-40">
                          {!isMissing ? (
                            <input
                              type="text"
                              disabled={isPublished}
                              value={getRow(r.id).draftRemarks}
                              onChange={(e) => updateRow(r.id, "draftRemarks", e.target.value)}
                              className={cn(
                                "w-full text-xs border rounded-lg px-2 py-1 outline-none transition-colors",
                                isPublished
                                  ? "border-transparent bg-transparent text-slate-600 cursor-default"
                                  : "border-slate-200 bg-white focus:border-indigo-400 focus:ring-1 focus:ring-indigo-200",
                                row.isDirty && "border-indigo-300"
                              )}
                              placeholder="Add remarks…"
                            />
                          ) : (
                            <span className="text-slate-300 text-xs italic">Absent / No submission</span>
                          )}
                        </td>
                        <td className="py-2.5 pl-2 text-center">
                          {!isPublished && !isMissing && (
                            <button
                              onClick={() => saveRow(r.id)}
                              disabled={!row.isDirty && r.marksObtained !== null}
                              className={cn(
                                "flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-lg transition-colors mx-auto",
                                row.isDirty
                                  ? "bg-indigo-600 text-white hover:bg-indigo-700"
                                  : r.marksObtained !== null
                                  ? "bg-emerald-50 text-emerald-700 cursor-default"
                                  : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                              )}
                            >
                              {r.marksObtained !== null && !row.isDirty
                                ? <><Check size={11} /> Saved</>
                                : <><Save size={11} /> Save</>
                              }
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </>
      )}

      {/* Publish confirm */}
      <Dialog
        open={publishConfirm}
        onClose={() => setPublishConfirm(false)}
        title="Publish Results"
        subtitle={selected?.title}
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <button className="text-sm px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50" onClick={() => setPublishConfirm(false)}>Cancel</button>
            <button className="text-sm px-4 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700" onClick={handlePublish}>Publish Now</button>
          </div>
        }
      >
        <div className="space-y-3">
          <p className="text-sm text-slate-600">
            Publishing will make marks and remarks visible to students. <strong>This cannot be undone.</strong>
          </p>
          <div className="bg-slate-50 rounded-lg p-3 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500">Graded submissions:</span>
              <span className="font-medium">{evalStats.evaluated}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Missing / ungraded:</span>
              <span className={cn("font-medium", evalStats.missing > 0 && "text-amber-600")}>
                {evalStats.missing + evalStats.pending}
              </span>
            </div>
          </div>
          {(evalStats.pending > 0) && (
            <div className="flex items-center gap-2 p-2 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-700">
              <AlertTriangle size={12} />
              {evalStats.pending} submission(s) not yet graded. They will show as blank.
            </div>
          )}
        </div>
      </Dialog>
    </div>
  );
}
