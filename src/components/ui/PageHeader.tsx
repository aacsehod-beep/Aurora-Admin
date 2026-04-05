import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

export function PageHeader({ title, subtitle, description, icon, action, children, className }: PageHeaderProps) {
  const desc = description ?? subtitle;
  return (
    <div className={cn("flex items-start justify-between gap-4", className)}>
      <div className="flex items-start gap-3">
        {icon && <div className="mt-0.5 shrink-0">{icon}</div>}
        <div>
          <h1 className="text-xl font-bold text-slate-800">{title}</h1>
          {desc && <p className="text-sm text-slate-500 mt-0.5">{desc}</p>}
        </div>
      </div>
      {(action || children) && (
        <div className="flex items-center gap-2 shrink-0">
          {action}
          {children}
        </div>
      )}
    </div>
  );
}

interface SectionCardProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  headerRight?: React.ReactNode;
  action?: React.ReactNode;
}

export function SectionCard({ title, subtitle, children, className, headerRight, action }: SectionCardProps) {
  const right = headerRight ?? action;
  return (
    <div className={cn("bg-white rounded-xl border border-slate-200", className)}>
      {(title || right) && (
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div>
            {title && <h2 className="text-sm font-semibold text-slate-800">{title}</h2>}
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          {right && <div>{right}</div>}
        </div>
      )}
      <div className="p-5">{children}</div>
    </div>
  );
}
