import { AlertTriangle, ArrowRight, Check, RotateCcw, X } from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import { formatRange } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function ProposalCard({ change, status }) {
  const resolved = change.status === "resolved";

  return (
    <li className={cn("cr-panel p-5", !resolved && "border-[#FECDD3]")}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-[#E2E8F0] bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[10.5px] text-[#475569]">{change.class}</span>
          <h3 className="text-[14px] font-semibold tracking-tight text-[#0F172A]">{change.subject}</h3>
          {change.reRepaired ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-1.5 py-0.5 text-[10px] text-[#B45309]">
              <RotateCcw className="h-2.5 w-2.5" />
              Re-repaired
            </span>
          ) : null}
        </div>
        <StatusBadge status={status || (resolved ? "modified" : "unresolved")} />
      </div>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <p className="cr-label">Before</p>
          <div className="mt-2 space-y-0.5 font-mono text-[11.5px] text-[#475569]">
            <p>{formatRange(change.before.start, change.before.end)}</p>
            <p>{change.before.teacher}</p>
            <p>{change.before.room}</p>
          </div>
        </div>
        <ArrowRight className="mx-auto hidden h-4 w-4 text-[#94A3B8] sm:block" />
        <div className={cn("rounded-lg border p-3", resolved ? "border-[#BFDBFE] bg-[#EFF6FF]" : "border-[#FECDD3] bg-[#FFF1F2]")}>
          <p className={cn("cr-label", resolved && "text-[#2563EB]")}>After</p>
          {resolved ? (
            <div className="mt-2 space-y-0.5 font-mono text-[11.5px] text-[#0F172A]">
              <p>{formatRange(change.after.start, change.after.end)}</p>
              <p>{change.after.teacher}</p>
              <p>{change.after.room}</p>
            </div>
          ) : (
            <p className="mt-2 font-mono text-[11.5px] text-[#BE123C]">No valid replacement</p>
          )}
        </div>
      </div>

      {resolved ? (
        <>
          <ul className="mt-4 space-y-1.5">
            {change.reasons.map((reason) => (
              <li key={reason} className="flex gap-2 text-[12px] leading-relaxed text-[#475569]">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#047857]" />
                {reason}
              </li>
            ))}
          </ul>
          <div className="mt-4 grid grid-cols-2 gap-1.5 sm:grid-cols-5">
            {change.checks.map((check) => (
              <div
                key={check.label}
                className={cn(
                  "flex items-center gap-1.5 rounded-md border px-2 py-1.5 text-[10.5px]",
                  check.pass ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]" : "border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C]"
                )}
              >
                {check.pass ? <Check className="h-3 w-3 shrink-0" /> : <X className="h-3 w-3 shrink-0" />}
                <span className="truncate">{check.label}</span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="mt-4 flex gap-2 rounded-lg border border-[#FECDD3] bg-[#FFF1F2] p-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#BE123C]" />
          <p className="text-[12px] leading-relaxed text-[#BE123C]">{change.reasons[0]}</p>
        </div>
      )}
    </li>
  );
}