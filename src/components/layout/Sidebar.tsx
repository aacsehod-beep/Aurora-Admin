"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Building2, GitBranch, BookOpen, Users, CalendarDays,
  Calendar, ClipboardList, Settings, UserSquare, BarChart3, Layers,
  BookMarked, CalendarClock, ClipboardCheck, Upload, Award,
  Users2, Activity, PenLine, Bell,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ROLE_CONFIG, NAV_ITEMS } from "@/lib/constants";
import { useAuth } from "@/context/AuthContext";

const ICON_MAP: Record<string, React.ElementType> = {
  LayoutDashboard, Building2, GitBranch, BookOpen, Users, CalendarDays,
  Calendar, ClipboardList, Settings, UserSquare, BarChart3, Layers,
  BookMarked, CalendarClock, ClipboardCheck, Upload, Award,
  Users2, Activity, PenLine, Bell,
};

export default function Sidebar() {
  const { user, role } = useAuth();
  const pathname = usePathname();

  const navItems = NAV_ITEMS.filter((item) => role && item.roles.includes(role));

  return (
    <aside className="flex flex-col w-64 bg-slate-900 text-white min-h-screen shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-700">
        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-indigo-600 font-bold text-white text-sm">
          AE
        </div>
        <div>
          <p className="text-sm font-semibold leading-none">Academic ERP</p>
          <p className="text-xs text-slate-400 mt-0.5">University Management</p>
        </div>
      </div>

      {/* Role Badge */}
      {role && (
        <div className="px-4 py-3">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full",
              "bg-slate-800 border border-slate-700",
              ROLE_CONFIG[role].color
            )}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-current" />
            {ROLE_CONFIG[role].label}
          </span>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = ICON_MAP[item.icon] ?? LayoutDashboard;
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + "/");

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors",
                isActive
                  ? "bg-indigo-600 text-white font-medium"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="flex-1 truncate">{item.label}</span>
              {item.badge !== undefined && (
                <span className="ml-auto text-xs bg-indigo-500 text-white px-1.5 py-0.5 rounded-full">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* User Footer */}
      {user && (
        <div className="px-4 py-4 border-t border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-xs font-bold text-white shrink-0">
              {user.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-white truncate">{user.name}</p>
              <p className="text-xs text-slate-400 truncate">{user.email}</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
