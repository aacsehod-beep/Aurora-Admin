"use client";

import { Bell, Search, ChevronDown } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ROLE_CONFIG, ROLE_DASHBOARDS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Role } from "@/lib/types";
import Link from "next/link";

const ROLES: Role[] = ["admin", "dean", "hod", "faculty", "student"];

export default function Topbar() {
  const { user, role, switchRole } = useAuth();

  return (
    <header className="h-14 bg-white border-b border-slate-200 flex items-center px-6 gap-4 shrink-0">
      {/* Search */}
      <div className="flex items-center gap-2 bg-slate-100 rounded-lg px-3 py-1.5 w-64">
        <Search className="w-4 h-4 text-slate-400 shrink-0" />
        <input
          className="bg-transparent text-sm text-slate-600 placeholder-slate-400 outline-none w-full"
          placeholder="Search..."
        />
      </div>

      <div className="flex-1" />

      {/* Role Switcher (dev convenience) */}
      <div className="flex items-center gap-1.5 group relative">
        <span className="text-xs text-slate-500 hidden sm:inline">View as:</span>
        <div className="relative">
          <button className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 transition-colors">
            {role && (
              <span className={cn("font-semibold", ROLE_CONFIG[role].color)}>
                {ROLE_CONFIG[role].label}
              </span>
            )}
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>
          <div className="absolute right-0 top-full mt-1 w-36 bg-white border border-slate-200 rounded-lg shadow-lg z-50 hidden group-focus-within:block group-hover:block">
            {ROLES.map((r) => (
              <Link
                key={r}
                href={ROLE_DASHBOARDS[r]}
                onClick={() => switchRole(r)}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 text-xs hover:bg-slate-50 first:rounded-t-lg last:rounded-b-lg",
                  role === r ? "bg-indigo-50 text-indigo-700 font-medium" : "text-slate-700"
                )}
              >
                <span className={cn("w-1.5 h-1.5 rounded-full", ROLE_CONFIG[r].bgColor.replace("bg-", "bg-"))} />
                {ROLE_CONFIG[r].label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Notifications */}
      <button className="relative p-2 rounded-full hover:bg-slate-100 transition-colors">
        <Bell className="w-4 h-4 text-slate-600" />
        <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
      </button>

      {/* Avatar */}
      {user && (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white">
            {user.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-medium text-slate-800 leading-none">{user.name}</p>
            <p className="text-xs text-slate-400 mt-0.5">{user.enrollmentNo ?? user.employeeId ?? "University"}</p>
          </div>
        </div>
      )}
    </header>
  );
}
