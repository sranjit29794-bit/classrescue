import { AlertTriangle, CheckCircle2, Circle, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";

const MAP = {
  original: { label: "Original", icon: Circle, className: "border-[#334155] bg-[#1E293B]/70 text-[#CBD5E1]" },
  modified: { label: "Modified", icon: Pencil, className: "border-[#0E7490]/60 bg-[#083344]/60 text-[#67E8F9]" },
  resolved: { label: "Resolved", icon: CheckCircle2, className: "border-[#047857]/60 bg-[#062C22]/70 text-[#6EE7B7]" },
  unresolved: { label: "Unresolved", icon: AlertTriangle, className: "border-[#BE123C]/60 bg-[#3B0A18]/60 text-[#FDA4AF]" },
  warning: { label: "Needs Attention", icon: AlertTriangle, className: "border-[#B45309]/60 bg-[#451A03]/50 text-[#FCD34D]" },
};

export default function StatusBadge({ status = "original", className, compact = false }) {
  const meta = MAP[status] || MAP.original;
  const Icon = meta.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium",
        compact ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-[10px] uppercase tracking-[0.1em]",
        meta.className,
        className
      )}
    >
      <Icon className={compact ? "h-2.5 w-2.5" : "h-3 w-3"} />
      {meta.label}
    </span>
  );
}

export const HISTORY_STATUS_CLASS = {
  Resolved: "border-[#047857]/60 bg-[#062C22]/70 text-[#6EE7B7]",
  "Partially Resolved": "border-[#B45309]/60 bg-[#451A03]/50 text-[#FCD34D]",
  Unresolved: "border-[#BE123C]/60 bg-[#3B0A18]/60 text-[#FDA4AF]",
  "No Impact": "border-[#334155] bg-[#1E293B]/70 text-[#CBD5E1]",
};