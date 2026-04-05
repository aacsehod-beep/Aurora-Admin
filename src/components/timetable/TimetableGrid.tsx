"use client";

import {
  MOCK_TIMETABLE,
  MOCK_TIME_SLOTS,
  MOCK_SUBJECTS,
  MOCK_USERS,
  MOCK_SECTIONS,
} from "@/lib/constants";
import { cn } from "@/lib/utils";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
type Day = (typeof DAYS)[number];

const TODAY_NAMES = [
  "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
] as const;

const SUBJECT_COLORS: { bg: string; text: string; border: string; dot: string }[] = [
  { bg: "bg-blue-100",    text: "text-blue-800",    border: "border-blue-200",    dot: "bg-blue-500"    },
  { bg: "bg-emerald-100", text: "text-emerald-800", border: "border-emerald-200", dot: "bg-emerald-500" },
  { bg: "bg-purple-100",  text: "text-purple-800",  border: "border-purple-200",  dot: "bg-purple-500"  },
  { bg: "bg-orange-100",  text: "text-orange-800",  border: "border-orange-200",  dot: "bg-orange-500"  },
  { bg: "bg-rose-100",    text: "text-rose-800",    border: "border-rose-200",    dot: "bg-rose-500"    },
  { bg: "bg-teal-100",    text: "text-teal-800",    border: "border-teal-200",    dot: "bg-teal-500"    },
];

function toMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function getSectionLabel(sectionId: string): string {
  const sec = MOCK_SECTIONS.find((s) => s.id === sectionId);
  return sec ? `Sec ${sec.name}` : sectionId;
}

interface TimetableGridProps {
  sectionId?: string;
  facultyId?: string;
  highlightToday?: boolean;
  className?: string;
}

export function TimetableGrid({
  sectionId,
  facultyId,
  highlightToday = true,
  className,
}: TimetableGridProps) {
  const todayName = TODAY_NAMES[new Date().getDay()] as Day;
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const currentSlotId = MOCK_TIME_SLOTS.find(
    (s) => nowMinutes >= toMinutes(s.startTime) && nowMinutes < toMinutes(s.endTime)
  )?.id;

  const entries = MOCK_TIMETABLE.filter((e) => {
    if (sectionId && e.sectionId !== sectionId) return false;
    if (facultyId && e.facultyId !== facultyId) return false;
    return true;
  });

  const subjectIds = [...new Set(entries.map((e) => e.subjectId))];
  const subjectColorMap: Record<string, number> = {};
  subjectIds.forEach((id, i) => {
    subjectColorMap[id] = i % SUBJECT_COLORS.length;
  });

  // Show section badge when viewing by faculty (multiple sections possible)
  const showSection = !sectionId && !!facultyId;

  return (
    <div className={cn("space-y-4", className)}>
      {/* Grid */}
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full min-w-[680px] text-sm border-collapse">
          <thead>
            <tr>
              <th className="w-28 px-3 py-3 text-left text-xs font-semibold text-slate-500 bg-slate-50 border-b border-r border-slate-200 sticky left-0 z-10">
                Time
              </th>
              {DAYS.map((day) => {
                const isToday = highlightToday && day === todayName;
                return (
                  <th
                    key={day}
                    className={cn(
                      "px-3 py-3 text-center text-xs font-semibold border-b border-r border-slate-200 last:border-r-0 min-w-[120px]",
                      isToday ? "bg-blue-50 text-blue-700" : "bg-slate-50 text-slate-600"
                    )}
                  >
                    <div className="flex items-center justify-center gap-1.5">
                      <span>{day.slice(0, 3)}</span>
                      {isToday && (
                        <span className="inline-flex items-center rounded-full bg-blue-500 px-1.5 py-0.5 text-[10px] text-white font-medium leading-none">
                          Today
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {MOCK_TIME_SLOTS.map((slot) => {
              const isCurrentSlot = highlightToday && slot.id === currentSlotId;
              return (
                <tr
                  key={slot.id}
                  className={cn(
                    "border-b border-slate-100 last:border-b-0",
                    isCurrentSlot ? "bg-amber-50/40" : "hover:bg-slate-50/40"
                  )}
                >
                  <td
                    className={cn(
                      "px-3 py-2 text-xs font-medium border-r border-slate-200 whitespace-nowrap sticky left-0 z-10",
                      isCurrentSlot ? "bg-amber-50 text-amber-700" : "bg-slate-50 text-slate-500"
                    )}
                  >
                    {slot.label}
                    {isCurrentSlot && (
                      <span className="block text-[10px] text-amber-600 font-semibold mt-0.5">
                        ▶ Now
                      </span>
                    )}
                  </td>
                  {DAYS.map((day) => {
                    const entry = entries.find(
                      (e) => e.day === day && e.timeSlotId === slot.id
                    );
                    const isToday = highlightToday && day === todayName;

                    if (!entry) {
                      return (
                        <td
                          key={day}
                          className={cn(
                            "px-2 py-2 border-r border-slate-100 last:border-r-0 h-16",
                            isToday && "bg-blue-50/20"
                          )}
                        />
                      );
                    }

                    const subject = MOCK_SUBJECTS.find((s) => s.id === entry.subjectId);
                    const facultyUser = MOCK_USERS.find((u) => u.id === entry.facultyId);
                    const colorSet = SUBJECT_COLORS[subjectColorMap[entry.subjectId]];

                    return (
                      <td
                        key={day}
                        className={cn(
                          "px-2 py-2 border-r border-slate-100 last:border-r-0",
                          isToday && "bg-blue-50/20"
                        )}
                      >
                        <div
                          className={cn(
                            "rounded-lg border px-2.5 py-2",
                            colorSet.bg,
                            colorSet.text,
                            colorSet.border
                          )}
                        >
                          <div className="flex items-start justify-between gap-1">
                            <p className="font-bold text-xs leading-tight truncate">
                              {subject?.code}
                            </p>
                            {subject?.type === "lab" && (
                              <span className="flex-shrink-0 text-[9px] font-semibold uppercase tracking-wide opacity-70 bg-white/50 rounded px-1 leading-4">
                                Lab
                              </span>
                            )}
                          </div>
                          <p className="text-xs truncate mt-0.5 opacity-90 leading-snug">
                            {subject?.name}
                          </p>
                          <p className="text-xs mt-1 opacity-70 truncate">
                            {facultyUser?.name?.split(" ").slice(-1)[0]}
                          </p>
                          <div className="flex items-center justify-between mt-0.5">
                            <p className="text-[10px] opacity-60">{entry.roomId}</p>
                            {showSection && (
                              <p className="text-[10px] font-semibold opacity-75">
                                {getSectionLabel(entry.sectionId)}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Subject Legend */}
      {subjectIds.length > 0 && (
        <div className="flex flex-wrap gap-x-5 gap-y-2 px-1 pt-1">
          {subjectIds.map((subId) => {
            const subject = MOCK_SUBJECTS.find((s) => s.id === subId);
            const colorSet = SUBJECT_COLORS[subjectColorMap[subId]];
            if (!subject) return null;
            return (
              <div key={subId} className="flex items-center gap-1.5">
                <span
                  className={cn(
                    "w-3 h-3 rounded-sm flex-shrink-0 border",
                    colorSet.bg,
                    colorSet.border
                  )}
                />
                <span className="text-xs text-slate-600">
                  <span className="font-semibold">{subject.code}</span>
                  <span className="mx-1 text-slate-300">—</span>
                  <span>{subject.name}</span>
                </span>
              </div>
            );
          })}
        </div>
      )}

      {entries.length === 0 && (
        <p className="text-center text-sm text-slate-400 py-6">No classes scheduled.</p>
      )}
    </div>
  );
}
