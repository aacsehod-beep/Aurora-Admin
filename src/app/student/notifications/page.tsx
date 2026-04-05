"use client";

import { useState, useMemo } from "react";
import { Bell, CheckCircle2, Clock, Star, BookOpen, CheckCheck } from "lucide-react";
import { PageHeader, SectionCard } from "@/components/ui/PageHeader";
import { Tabs } from "@/components/ui/Tabs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { STUDENT_NOTIFICATIONS } from "@/lib/mock-student";
import type { StudentNotification, NotificationType } from "@/lib/mock-student";
import { cn } from "@/lib/utils";

// ─── Helpers ──────────────────────────────────────────────────────────────
function typeIcon(type: NotificationType) {
  if (type === "marks_published") return <Star size={16} className="text-emerald-600" />;
  if (type === "deadline")        return <Clock size={16} className="text-amber-600" />;
  if (type === "late_allowed")    return <CheckCircle2 size={16} className="text-blue-600" />;
  if (type === "assessment_open") return <BookOpen size={16} className="text-indigo-600" />;
  return <Bell size={16} className="text-slate-500" />;
}

function typeBgColor(type: NotificationType, read: boolean) {
  if (read) return "bg-slate-50 border-slate-200";
  if (type === "marks_published") return "bg-emerald-50/40 border-emerald-200";
  if (type === "deadline")        return "bg-amber-50/40  border-amber-200";
  if (type === "late_allowed")    return "bg-blue-50/40   border-blue-200";
  if (type === "assessment_open") return "bg-indigo-50/40 border-indigo-200";
  return "bg-slate-50 border-slate-200";
}

function typeLabel(type: NotificationType) {
  if (type === "marks_published") return <Badge variant="success" size="sm">Marks Published</Badge>;
  if (type === "deadline")        return <Badge variant="warning" size="sm">Deadline Alert</Badge>;
  if (type === "late_allowed")    return <Badge variant="info"    size="sm">Late Accepted</Badge>;
  if (type === "assessment_open") return <Badge variant="default" size="sm">New Assignment</Badge>;
  return null;
}

const FILTER_TABS = [
  { key: "all",      label: "All" },
  { key: "unread",   label: "Unread" },
  { key: "deadline", label: "Deadlines" },
  { key: "marks_published", label: "Results" },
];

// ─── Component ────────────────────────────────────────────────────────────
export default function StudentNotificationsPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [notifications, setNotifications] = useState(STUDENT_NOTIFICATIONS);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const tabsWithBadge = FILTER_TABS.map((t) => ({
    ...t,
    badge: t.key === "unread" ? unreadCount : undefined,
  }));

  const displayed = useMemo(() => {
    return notifications.filter((n) => {
      if (activeTab === "unread")          return !n.isRead;
      if (activeTab === "deadline")        return n.type === "deadline";
      if (activeTab === "marks_published") return n.type === "marks_published";
      return true;
    });
  }, [notifications, activeTab]);

  function markRead(id: string) {
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, isRead: true } : n));
  }

  function markAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        subtitle="Stay updated on deadlines, published marks, and announcements"
        action={
          unreadCount > 0 ? (
            <Button variant="outline" size="sm" icon={<CheckCheck size={14} />} onClick={markAllRead}>
              Mark all read
            </Button>
          ) : undefined
        }
      />

      {/* ── Summary strip ── */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Total",     value: notifications.length,    bg: "bg-slate-50  border-slate-200  text-slate-700" },
          { label: "Unread",    value: unreadCount,             bg: "bg-indigo-50 border-indigo-200 text-indigo-700" },
          { label: "Deadlines", value: notifications.filter((n) => n.type === "deadline").length,        bg: "bg-amber-50  border-amber-200  text-amber-700" },
          { label: "Results",   value: notifications.filter((n) => n.type === "marks_published").length, bg: "bg-emerald-50 border-emerald-200 text-emerald-700" },
        ].map((c) => (
          <div key={c.label} className={`border rounded-xl p-3 text-center ${c.bg}`}>
            <p className="text-2xl font-bold">{c.value}</p>
            <p className="text-xs font-medium mt-0.5">{c.label}</p>
          </div>
        ))}
      </div>

      {/* ── Tabs ── */}
      <Tabs tabs={tabsWithBadge} active={activeTab} onChange={setActiveTab} />

      {/* ── List ── */}
      <SectionCard>
        {displayed.length === 0 ? (
          <div className="text-center py-12">
            <Bell size={36} className="mx-auto text-slate-200 mb-3" />
            <p className="text-sm text-slate-400">
              {activeTab === "unread" ? "You're all caught up!" : "No notifications here."}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {displayed.map((notif) => (
              <div
                key={notif.id}
                className={cn(
                  "border rounded-xl p-4 cursor-pointer transition-colors",
                  typeBgColor(notif.type, notif.isRead),
                  !notif.isRead && "hover:opacity-90"
                )}
                onClick={() => markRead(notif.id)}
              >
                <div className="flex items-start gap-3">
                  {/* Icon */}
                  <div className={cn(
                    "w-9 h-9 rounded-xl flex items-center justify-center shrink-0",
                    notif.type === "marks_published" ? "bg-emerald-100" :
                    notif.type === "deadline"        ? "bg-amber-100" :
                    notif.type === "late_allowed"    ? "bg-blue-100" :
                    "bg-indigo-100"
                  )}>
                    {typeIcon(notif.type)}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={cn(
                          "text-sm font-semibold",
                          notif.isRead ? "text-slate-600" : "text-slate-900"
                        )}>
                          {notif.title}
                        </span>
                        {!notif.isRead && (
                          <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0" />
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {typeLabel(notif.type)}
                        <Badge variant="neutral" size="sm">{notif.subjectCode}</Badge>
                      </div>
                    </div>
                    <p className={cn(
                      "text-xs mt-1 leading-relaxed",
                      notif.isRead ? "text-slate-400" : "text-slate-600"
                    )}>
                      {notif.message}
                    </p>
                    <p className="text-xs text-slate-400 mt-1.5">{notif.createdAt}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
