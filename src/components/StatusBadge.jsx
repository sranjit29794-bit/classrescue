import { AlertTriangle, CheckCircle2, Circle, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";

const MAP = {
  original: { label: "Original", icon: Circle, className: "border-[#E2E8F0] bg-[#F1F5F9] text-[#475569]" },
  modified: { label: "Modified", icon: Pencil, className: "border-[#A5F3FC] bg-[#ECFEFF] text-[#0E7490]" },
  resolved: { label: "Resolved", icon: CheckCircle2, className: "border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]" },
  unresolved: { label: "Unresolved", icon: AlertTriangle, className: "border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C]" },
  warning: { label: "Needs Attention", icon: AlertTriangle, className: "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]" },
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
  Resolved: "border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]",
  "Partially Resolved": "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]",
  Unresolved: "border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C]",
  "No Impact": "border-[#E2E8F0] bg-[#F1F5F9] text-[#475569]",
};