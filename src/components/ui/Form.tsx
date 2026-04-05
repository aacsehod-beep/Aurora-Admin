import { cn } from "@/lib/utils";

// ─── Input ────────────────────────────────────────────────────────────────────
interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "prefix"> {
  label?: string;
  error?: string;
  hint?: string;
  prefix?: React.ReactNode;
}

export function Input({ label, error, hint, prefix, className, id, ...props }: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-medium text-slate-700">
          {label}
          {props.required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      <div className={cn("flex items-center rounded-lg border bg-white transition-colors", error ? "border-red-400 focus-within:ring-red-400" : "border-slate-200 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-200")}>
        {prefix && <span className="pl-3 text-slate-400 shrink-0">{prefix}</span>}
        <input
          id={inputId}
          className={cn("flex-1 px-3 py-2 text-sm text-slate-800 bg-transparent placeholder-slate-400 outline-none", prefix && "pl-2", className)}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
      {hint && !error && <p className="text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

// ─── Select ───────────────────────────────────────────────────────────────────
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  options: { value: string; label: string }[];
  placeholder?: string;
}

export function Select({ label, error, hint, options, placeholder, className, id, ...props }: SelectProps) {
  const selectId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={selectId} className="block text-xs font-medium text-slate-700">
          {label}
          {props.required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      <select
        id={selectId}
        className={cn(
          "w-full px-3 py-2 text-sm border rounded-lg bg-white text-slate-800 outline-none transition-colors",
          error ? "border-red-400 focus:ring-1 focus:ring-red-400" : "border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200",
          className
        )}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {error && <p className="text-xs text-red-500">{error}</p>}
      {hint && !error && <p className="text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

// ─── Textarea ─────────────────────────────────────────────────────────────────
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export function Textarea({ label, error, hint, className, id, ...props }: TextareaProps) {
  const taId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={taId} className="block text-xs font-medium text-slate-700">
          {label}
          {props.required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      <textarea
        id={taId}
        className={cn(
          "w-full px-3 py-2 text-sm border rounded-lg bg-white text-slate-800 placeholder-slate-400 outline-none resize-none transition-colors",
          error ? "border-red-400 focus:ring-1 focus:ring-red-400" : "border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200",
          className
        )}
        rows={3}
        {...props}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
      {hint && !error && <p className="text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

// ─── FormRow ──────────────────────────────────────────────────────────────────
export function FormRow({ children, cols = 2 }: { children: React.ReactNode; cols?: 1 | 2 | 3 }) {
  return (
    <div className={cn("grid gap-4", {
      "grid-cols-1": cols === 1,
      "grid-cols-1 sm:grid-cols-2": cols === 2,
      "grid-cols-1 sm:grid-cols-3": cols === 3,
    })}>
      {children}
    </div>
  );
}

// ─── FormSection ──────────────────────────────────────────────────────────────
export function FormSection({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      {title && <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide border-b border-slate-100 pb-2">{title}</p>}
      {children}
    </div>
  );
}
