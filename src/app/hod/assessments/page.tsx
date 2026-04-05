"use client";

import React, { useState } from "react";
import { Search, CheckCircle, XCircle, Eye, ChevronDown, ChevronUp } from "lucide-react";
import { SectionCard } from "@/components/ui/PageHeader";
import { Tabs } from "@/components/ui/Tabs";
import { Badge } from "@/components/ui/Badge";
import { Dialog } from "@/components/ui/Dialog";
import { Textarea, FormSection } from "@/components/ui/Form";
import { HOD_ASSESSMENTS } from "@/lib/mock-hod";
import type { HodAssessment, ApprovalStatus } from "@/lib/mock-hod";

const TABS = [
  { key: "pending",  label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
  { key: "all",      label: "All" },
];

export default function HodAssessmentsPage() {
  const [activeTab, setActiveTab]   = useState("pending");
  const [search, setSearch]         = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const [assessments, setAssessments] = useState(HOD_ASSESSMENTS);

  // Reject dialog
  const [rejectOpen, setRejectOpen]   = useState(false);
  const [rejectTarget, setRejectTarget] = useState<HodAssessment | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  // Detail expand
  const [expanded, setExpanded] = useState<string | null>(null);

  function handleApprove(id: string) {
    setAssessments((prev) =>
      prev.map((a) => a.id === id ? { ...a, approvalStatus: "approved" as ApprovalStatus } : a)
    );
  }

  function openRejectDialog(a: HodAssessment) {
    setRejectTarget(a);
    setRejectReason(a.rejectionReason ?? "");
    setRejectOpen(true);
  }

  function saveReject() {
    if (!rejectTarget || !rejectReason.trim()) return;
    setAssessments((prev) =>
      prev.map((a) =>
        a.id === rejectTarget.id
          ? { ...a, approvalStatus: "rejected" as ApprovalStatus, rejectionReason: rejectReason }
          : a
      )
    );
    setRejectOpen(false);
    setRejectReason("");
  }

  const filtered = assessments.filter((a) => {
    const tabMatch =
      activeTab === "all" ||
      a.approvalStatus === activeTab;
    const typeMatch = typeFilter === "all" || a.type === typeFilter;
    const searchMatch =
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.subjectCode.toLowerCase().includes(search.toLowerCase()) ||
      a.facultyName.toLowerCase().includes(search.toLowerCase());
    return tabMatch && typeMatch && searchMatch;
  });

  const counts = {
    pending:  assessments.filter((a) => a.approvalStatus === "pending").length,
    approved: assessments.filter((a) => a.approvalStatus === "approved").length,
    rejected: assessments.filter((a) => a.approvalStatus === "rejected").length,
    all:      assessments.length,
  };

  const statusBadge = (s: ApprovalStatus) => {
    if (s === "pending")  return <Badge variant="warning"  size="sm" dot>Pending</Badge>;
    if (s === "approved") return <Badge variant="success"  size="sm" dot>Approved</Badge>;
    if (s === "rejected") return <Badge variant="danger"   size="sm" dot>Rejected</Badge>;
    return null;
  };

  const assessTypeBadge = (t: string) => {
    const map: Record<string, "info" | "success" | "purple" | "warning" | "neutral"> = {
      quiz: "info", midterm: "warning", assignment: "neutral", lab: "success", final: "purple",
    };
    return map[t] ?? "neutral";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Assessment Approval</h1>
        <p className="text-sm text-slate-500 mt-0.5">Review and approve faculty-created assessments before they are published to students.</p>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Pending Review", value: counts.pending, color: "text-amber-700 bg-amber-50 border-amber-200" },
          { label: "Approved",       value: counts.approved, color: "text-emerald-700 bg-emerald-50 border-emerald-200" },
          { label: "Rejected",       value: counts.rejected, color: "text-red-700 bg-red-50 border-red-200" },
        ].map((c) => (
          <div key={c.label} className={`border rounded-xl p-4 ${c.color}`}>
            <div className="text-2xl font-bold">{c.value}</div>
            <div className="text-xs mt-0.5 font-medium">{c.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="w-full pl-8 pr-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300"
            placeholder="Search by title, subject, or faculty…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="all">All Types</option>
          <option value="quiz">Quiz</option>
          <option value="assignment">Assignment</option>
          <option value="midterm">Midterm</option>
          <option value="lab">Lab</option>
          <option value="final">Final</option>
        </select>
      </div>

      <Tabs
        tabs={TABS.map((t) => ({ ...t, badge: counts[t.key as keyof typeof counts] }))}
        active={activeTab}
        onChange={setActiveTab}
      />

      <SectionCard
        title={`${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Assessments`}
        subtitle={`${filtered.length} record${filtered.length !== 1 ? "s" : ""}`}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left font-medium text-slate-500 pb-2 pr-2 w-6"></th>
                <th className="text-left font-medium text-slate-500 pb-2 pr-4">Assessment</th>
                <th className="text-left font-medium text-slate-500 pb-2 px-2">Faculty</th>
                <th className="text-center font-medium text-slate-500 pb-2 px-2">Type</th>
                <th className="text-center font-medium text-slate-500 pb-2 px-2">Marks</th>
                <th className="text-center font-medium text-slate-500 pb-2 px-2">Due</th>
                <th className="text-center font-medium text-slate-500 pb-2 px-2">Submissions</th>
                <th className="text-center font-medium text-slate-500 pb-2 px-2">Status</th>
                {(activeTab === "pending" || activeTab === "all") && (
                  <th className="text-center font-medium text-slate-500 pb-2 pl-2">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((a) => (
                <React.Fragment key={a.id}>
                  <tr className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 pr-2">
                      <button
                        onClick={() => setExpanded((prev) => prev === a.id ? null : a.id)}
                        className="text-slate-400 hover:text-slate-600"
                      >
                        {expanded === a.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </button>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="font-medium text-slate-800">{a.title}</div>
                      <div className="text-xs text-slate-400">{a.subjectCode} · Wk {a.weekNumber}</div>
                    </td>
                    <td className="py-3 px-2 text-slate-600">{a.facultyName}</td>
                    <td className="py-3 px-2 text-center">
                      <Badge variant={assessTypeBadge(a.type)} size="sm" className="capitalize">{a.type}</Badge>
                    </td>
                    <td className="py-3 px-2 text-center text-slate-600">{a.maxMarks}</td>
                    <td className="py-3 px-2 text-center text-slate-500">{a.dueDate}</td>
                    <td className="py-3 px-2 text-center">
                      <span className="text-slate-700 font-medium">{a.submissionsReceived}</span>
                      <span className="text-slate-400">/{a.totalStudents}</span>
                    </td>
                    <td className="py-3 px-2 text-center">{statusBadge(a.approvalStatus)}</td>
                    {(activeTab === "pending" || activeTab === "all") && (
                      <td className="py-3 pl-2">
                        {a.approvalStatus === "pending" && (
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleApprove(a.id)}
                              className="flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-2 py-1 rounded-md transition-colors"
                            >
                              <CheckCircle size={12} /> Approve
                            </button>
                            <button
                              onClick={() => openRejectDialog(a)}
                              className="flex items-center gap-1 text-xs font-medium text-red-700 hover:text-red-900 bg-red-50 hover:bg-red-100 px-2 py-1 rounded-md transition-colors"
                            >
                              <XCircle size={12} /> Reject
                            </button>
                          </div>
                        )}
                        {a.approvalStatus !== "pending" && (
                          <div className="flex justify-center">
                            <Eye size={13} className="text-slate-300" />
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                  {expanded === a.id && (
                    <tr key={`${a.id}-detail`} className="bg-slate-50">
                      <td colSpan={9} className="py-3 px-4">
                        <div className="grid grid-cols-3 gap-4 text-xs">
                          <div>
                            <span className="text-slate-500">Subject Name</span>
                            <p className="font-medium text-slate-700 mt-0.5">{a.subjectName}</p>
                          </div>
                          <div>
                            <span className="text-slate-500">Weightage</span>
                            <p className="font-medium text-slate-700 mt-0.5">{a.weightage}%</p>
                          </div>
                          <div>
                            <span className="text-slate-500">Submitted At</span>
                            <p className="font-medium text-slate-700 mt-0.5">{a.submittedAt}</p>
                          </div>
                          {a.rejectionReason && (
                            <div className="col-span-3">
                              <span className="text-slate-500">Rejection Reason</span>
                              <p className="mt-1 text-red-700 bg-red-50 rounded-lg px-3 py-2">{a.rejectionReason}</p>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400 text-sm">No assessments found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Reject Dialog */}
      <Dialog
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        title="Reject Assessment"
        subtitle={rejectTarget ? `${rejectTarget.title} — ${rejectTarget.subjectCode}` : ""}
        size="md"
        footer={
          <div className="flex justify-end gap-2">
            <button
              className="text-sm px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              onClick={() => setRejectOpen(false)}
            >
              Cancel
            </button>
            <button
              disabled={!rejectReason.trim()}
              className="text-sm px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={saveReject}
            >
              Confirm Rejection
            </button>
          </div>
        }
      >
        <FormSection>
          <Textarea
            label="Reason for Rejection"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            rows={4}
            required
            placeholder="Explain why this assessment is being rejected so the faculty can revise and resubmit…"
          />
        </FormSection>
      </Dialog>
    </div>
  );
}
