"use client";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({ page, pageSize, total, onPageChange, className }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = Math.min((page - 1) * pageSize + 1, total);
  const end = Math.min(page * pageSize, total);

  const pages: (number | "…")[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (page > 3) pages.push("…");
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i);
    if (page < totalPages - 2) pages.push("…");
    pages.push(totalPages);
  }

  const btn = (label: React.ReactNode, target: number, disabled: boolean) => (
    <button
      onClick={() => onPageChange(target)}
      disabled={disabled}
      className={cn(
        "flex items-center justify-center w-8 h-8 rounded-md text-sm transition-colors",
        disabled ? "text-slate-300 cursor-not-allowed" : "text-slate-600 hover:bg-slate-100"
      )}
    >
      {label}
    </button>
  );

  return (
    <div className={cn("flex items-center justify-between gap-4 py-3 px-1", className)}>
      <p className="text-xs text-slate-500">
        Showing <span className="font-medium text-slate-700">{total === 0 ? 0 : start}–{end}</span> of <span className="font-medium text-slate-700">{total}</span>
      </p>
      <div className="flex items-center gap-0.5">
        {btn(<ChevronsLeft className="w-4 h-4" />, 1, page === 1)}
        {btn(<ChevronLeft className="w-4 h-4" />, page - 1, page === 1)}
        {pages.map((p, i) =>
          p === "…" ? (
            <span key={`ellipsis-${i}`} className="w-8 h-8 flex items-center justify-center text-slate-400 text-sm">…</span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p as number)}
              className={cn(
                "w-8 h-8 rounded-md text-sm transition-colors",
                p === page ? "bg-indigo-600 text-white font-semibold" : "text-slate-600 hover:bg-slate-100"
              )}
            >
              {p}
            </button>
          )
        )}
        {btn(<ChevronRight className="w-4 h-4" />, page + 1, page === totalPages)}
        {btn(<ChevronsRight className="w-4 h-4" />, totalPages, page === totalPages)}
      </div>
    </div>
  );
}

// ─── usePagination hook ───────────────────────────────────────────────────────
export function usePagination<T>(items: T[], pageSize = 10) {
  const [page, setPage] = React.useState(1);
  const totalPages = Math.ceil(items.length / pageSize);
  const paginated = items.slice((page - 1) * pageSize, page * pageSize);
  const reset = () => setPage(1);
  return { page, setPage, totalPages, paginated, total: items.length, reset };
}

import React from "react";
