import { AlertTriangle, CheckCircle2, Circle, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";

const MAP = {
  original: { label: "Original", icon: Circle, className: "border-[#E4E7EC] bg-[#F2F4F7] text-[#344054]" },
  modified: { label: "Modified", icon: Pencil, className: "border-[#C7D7FE] bg-[#EFF4FF] text-[#1D4ED8]" },
  resolved: { label: "Resolved", icon: CheckCircle2, className: "border-[#ABEFC6] bg-[#ECFDF3] text-[#067647]" },
  unresolved: { label: "Unresolved", icon: AlertTriangle, className: "border-[#FECDCA] bg-[#FEF3F2] text-[#B42318]" },
  warning: { label: "Needs Attention", icon: AlertTriangle, className: "border-[#FEDF89] bg-[#FFFAEB] text-[#B54708]" },
};

export default function StatusBadge({ status = "original", className, compact = false }) {
  const meta = MAP[status] || MAP.original;
  const Icon = meta.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium",
        compact ? "px-2 py-0.5 text-[12px]" : "px-2.5 py-0.5 text-[12px]",
        meta.className,
        className
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      {meta.label}
    </span>
  );
}

export const HISTORY_STATUS_CLASS = {
  Resolved: "border-[#ABEFC6] bg-[#ECFDF3] text-[#067647]",
  "Partially Resolved": "border-[#FEDF89] bg-[#FFFAEB] text-[#B54708]",
  Unresolved: "border-[#FECDCA] bg-[#FEF3F2] text-[#B42318]",
  "No Impact": "border-[#E4E7EC] bg-[#F2F4F7] text-[#344054]",
};
