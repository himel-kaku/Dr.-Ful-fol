import { type ButtonHTMLAttributes, type ReactNode, useEffect } from "react";
import { Bug, Droplets, FlaskConical, Hammer, Leaf, Scissors, Sprout, Wheat, X } from "lucide-react";
import type { CaseStatus, TaskType } from "../types";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

type Variant = "primary" | "secondary" | "ghost" | "danger" | "dark";
export function Button({ variant = "primary", className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  const v = {
    primary: "bg-brand text-white hover:bg-brand-dark",
    secondary: "bg-soft text-ink hover:bg-mint/50",
    ghost: "bg-transparent text-brand hover:bg-soft",
    danger: "bg-red-50 text-red-700 hover:bg-red-100",
    dark: "bg-deep text-white hover:bg-ink",
  }[variant];
  return (
    <button
      {...p}
      className={cx("inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed", v, className)}
    />
  );
}

export function Card({ children, className, onClick }: { children: ReactNode; className?: string; onClick?: () => void }) {
  return (
    <div onClick={onClick} className={cx("rounded-2xl border border-soft bg-white p-4 shadow-card", onClick && "cursor-pointer hover:border-mint", className)}>
      {children}
    </div>
  );
}

export function Pill({ children, tone = "green", className }: { children: ReactNode; tone?: "green" | "dark" | "amber" | "red" | "grey" | "mint"; className?: string }) {
  const t = {
    green: "bg-soft text-brand-dark",
    dark: "bg-deep text-white",
    amber: "bg-amber-100 text-amber-800",
    red: "bg-red-100 text-red-700",
    grey: "bg-gray-100 text-gray-700",
    mint: "bg-mint text-ink",
  }[tone];
  return <span className={cx("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold", t, className)}>{children}</span>;
}

export function StatusChip({ status }: { status: CaseStatus }) {
  const m: Record<CaseStatus, [string, "amber" | "red" | "green" | "grey"]> = {
    assigned: ["With expert", "amber"],
    need_info: ["More info needed", "red"],
    answered: ["Answered", "green"],
    closed: ["Closed", "grey"],
  };
  const [label, tone] = m[status];
  return <Pill tone={tone}>{label}</Pill>;
}

export function PriorityChip({ p }: { p: "high" | "medium" | "low" }) {
  return <Pill tone={p === "high" ? "red" : p === "medium" ? "amber" : "grey"}>{p === "high" ? "High" : p === "medium" ? "Medium" : "Low"} priority</Pill>;
}

export const TASK_STYLE: Record<TaskType, { icon: typeof Droplets; bg: string; fg: string; dot: string; label: string }> = {
  water: { dot: "bg-sky-600", icon: Droplets, bg: "bg-sky-100", fg: "text-sky-700", label: "Water" },
  fertilizer: { dot: "bg-brand", icon: Leaf, bg: "bg-soft", fg: "text-brand-dark", label: "Fertilizer" },
  medicine: { dot: "bg-rose-600", icon: FlaskConical, bg: "bg-rose-100", fg: "text-rose-700", label: "Medicine" },
  weeding: { dot: "bg-lime-700", icon: Scissors, bg: "bg-lime-100", fg: "text-lime-800", label: "Weeding" },
  check: { dot: "bg-amber-600", icon: Bug, bg: "bg-amber-100", fg: "text-amber-800", label: "Check" },
  harvest: { dot: "bg-yellow-600", icon: Wheat, bg: "bg-yellow-100", fg: "text-yellow-800", label: "Harvest" },
  prep: { dot: "bg-stone-600", icon: Hammer, bg: "bg-stone-100", fg: "text-stone-700", label: "Field work" },
};

export function TaskIcon({ type, size = 36 }: { type: TaskType; size?: number }) {
  const s = TASK_STYLE[type] ?? { icon: Sprout, bg: "bg-soft", fg: "text-brand" };
  const I = s.icon;
  return (
    <span className={cx("inline-flex shrink-0 items-center justify-center rounded-full", s.bg, s.fg)} style={{ width: size, height: size }}>
      <I size={size * 0.5} />
    </span>
  );
}

export function ConfidenceBar({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  const pct = Math.round(value * 100);
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className={cx("font-medium", highlight ? "text-ink" : "text-body")}>{label}</span>
        <span className="font-semibold text-ink">{pct}%</span>
      </div>
      <div className="h-2.5 rounded-full bg-soft">
        <div className={cx("h-2.5 rounded-full", highlight ? "bg-brand" : "bg-mint")} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4" onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={title}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-ink">{title}</h3>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-1 text-body hover:bg-soft">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Empty({ icon, title, text, action }: { icon: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-mint bg-white px-6 py-10 text-center">
      <div className="mb-3 rounded-full bg-soft p-3 text-brand">{icon}</div>
      <p className="font-semibold text-ink">{title}</p>
      {text && <p className="mt-1 text-sm text-body">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Avatar({ name, size = 36, dark }: { name: string; size?: number; dark?: boolean }) {
  const initials = name.replace("Dr. ", "").split(" ").map((p) => p[0]).slice(0, 2).join("");
  return (
    <span
      className={cx("inline-flex shrink-0 items-center justify-center rounded-full font-bold", dark ? "bg-mint text-ink" : "bg-deep text-mint")}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {initials}
    </span>
  );
}

export function Field({ label, children, hint, group }: { label: string; children: ReactNode; hint?: string; group?: boolean }) {
  if (group) {
    return (
      <div role="group" aria-label={label}>
        <span className="mb-1 block text-sm font-semibold text-ink">{label}</span>
        {children}
        {hint && <span className="mt-1 block text-xs text-body">{hint}</span>}
      </div>
    );
  }
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-body">{hint}</span>}
    </label>
  );
}

export const inputCls =
  "w-full min-w-0 rounded-xl border border-pale bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-mint/50";

export function DemoNote({ children }: { children: ReactNode }) {
  return <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">{children}</p>;
}
