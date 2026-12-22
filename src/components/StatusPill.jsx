import { AlertTriangle, CheckCircle2, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const MAP = {
  clear: { label: "All Clear", icon: CheckCircle2, className: "border-[#047857]/60 bg-[#062C22]/70 text-[#6EE7B7]" },
  recovered: { label: "Recovered", icon: ShieldCheck, className: "border-[#0E7490]/60 bg-[#083344]/60 text-[#67E8F9]" },
  attention: { label: "Needs Attention", icon: AlertTriangle, className: "border-[#BE123C]/60 bg-[#3B0A18]/60 text-[#FDA4AF]" },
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