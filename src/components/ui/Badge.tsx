import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "success" | "warning" | "danger" | "info" | "purple" | "neutral";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
  dot?: boolean;
  size?: "sm" | "md";
}

const VARIANT_STYLES: Record<BadgeVariant, string> = {
  default: "bg-indigo-100 text-indigo-700 border-indigo-200",
  success: "bg-green-100 text-green-700 border-green-200",
  warning: "bg-amber-100 text-amber-700 border-amber-200",
  danger: "bg-red-100 text-red-700 border-red-200",
  info: "bg-blue-100 text-blue-700 border-blue-200",
  purple: "bg-purple-100 text-purple-700 border-purple-200",
  neutral: "bg-slate-100 text-slate-600 border-slate-200",
};

export function Badge({ children, variant = "default", className, dot, size = "md" }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-medium rounded-full border",
        size === "sm" ? "text-xs px-1.5 py-0 leading-5" : "text-xs px-2 py-0.5",
        VARIANT_STYLES[variant],
        className
      )}
    >
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

// Status badge helper
export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, BadgeVariant> = {
    active: "success",
    upcoming: "info",
    completed: "neutral",
    assessment: "warning",
    published: "success",
    draft: "neutral",
    pending: "warning",
    submitted: "info",
    late: "danger",
    evaluated: "success",
    pass: "success",
    fail: "danger",
  };
  return <Badge variant={map[status.toLowerCase()] ?? "neutral"} dot>{status}</Badge>;
}
