import { AlertTriangle, CheckCircle2, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const MAP = {
  clear: { label: "All Clear", icon: CheckCircle2, className: "border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]" },
  recovered: { label: "Recovered", icon: ShieldCheck, className: "border-[#A5F3FC] bg-[#ECFEFF] text-[#0E7490]" },
  attention: { label: "Needs Attention", icon: AlertTriangle, className: "border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C]" },
};

export default function StatusPill({ status, className }) {
  const meta = MAP[status?.key] || MAP.clear;
  const Icon = meta.icon;
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-tight", meta.className, className)}>
      <Icon className="h-3.5 w-3.5" />
      {meta.label}
    </span>
  );
}