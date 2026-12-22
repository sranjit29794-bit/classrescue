import { AlertTriangle, CheckCircle2, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const MAP = {
  clear: { label: "All Clear", icon: CheckCircle2, className: "border-[#ABEFC6] bg-[#ECFDF3] text-[#067647]" },
  recovered: { label: "Recovered", icon: ShieldCheck, className: "border-[#C7D7FE] bg-[#EFF4FF] text-[#1D4ED8]" },
  attention: { label: "Needs Attention", icon: AlertTriangle, className: "border-[#FECDCA] bg-[#FEF3F2] text-[#B42318]" },
};

export default function StatusPill({ status, className }) {
  const meta = MAP[status?.key] || MAP.clear;
  const Icon = meta.icon;
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-semibold tracking-tight", meta.className, className)}>
      <Icon className="h-3.5 w-3.5" />
      {meta.label}
    </span>
  );
}
