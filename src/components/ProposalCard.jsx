import { AlertTriangle, ArrowRight, Check, RotateCcw, X } from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import { formatRange } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function ProposalCard({ change, status }) {
  const resolved = change.status === "resolved";

  return (
    <li className={cn("cr-panel p-5", !resolved && "border-[#BE123C]/60")}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-[#334155] bg-[#0D1424] px-1.5 py-0.5 font-mono text-[10.5px] text-[#CBD5E1]">{change.class}</span>
          <h3 className="text-[14px] font-semibold tracking-tight text-[#F8FAFC]">{change.subject}</h3>
          {change.reRepaired ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#B45309]/60 bg-[#451A03]/50 px-1.5 py-0.5 text-[10px] text-[#FCD34D]">
              <RotateCcw className="h-2.5 w-2.5" />
              Re-repaired
            </span>
          ) : null}
        </div>
        <StatusBadge status={status || (resolved ? "modified" : "unresolved")} />
      </div>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <div className="rounded-lg border border-[#1E293B] bg-[#0D1424] p-3">
          <p className="cr-label">Before</p>
          <div className="mt-2 space-y-0.5 font-mono text-[11.5px] text-[#94A3B8]">
            <p>{formatRange(change.before.start, change.before.end)}</p>
            <p>{change.before.teacher}</p>
            <p>{change.before.room}</p>
          </div>
        </div>
        <ArrowRight className="mx-auto hidden h-4 w-4 text-[#64748B] sm:block" />
        <div className={cn("rounded-lg border p-3", resolved ? "border-[#1E40AF]/60 bg-[#0F1B33]" : "border-[#BE123C]/60 bg-[#3B0A18]/60")}>
          <p className={cn("cr-label", resolved && "text-[#93C5FD]")}>After</p>
          {resolved ? (
            <div className="mt-2 space-y-0.5 font-mono text-[11.5px] text-[#F8FAFC]">
              <p>{formatRange(change.after.start, change.after.end)}</p>
              <p>{change.after.teacher}</p>
              <p>{change.after.room}</p>
            </div>
          ) : (
            <p className="mt-2 font-mono text-[11.5px] text-[#FDA4AF]">No valid replacement</p>
          )}
        </div>
      </div>

      {resolved ? (
        <>
          <ul className="mt-4 space-y-1.5">
            {change.reasons.map((reason) => (
              <li key={reason} className="flex gap-2 text-[12px] leading-relaxed text-[#CBD5E1]">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6EE7B7]" />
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
                  check.pass ? "border-[#047857]/60 bg-[#062C22]/70 text-[#6EE7B7]" : "border-[#BE123C]/60 bg-[#3B0A18]/60 text-[#FDA4AF]"
                )}
              >
                {check.pass ? <Check className="h-3 w-3 shrink-0" /> : <X className="h-3 w-3 shrink-0" />}
                <span className="truncate">{check.label}</span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="mt-4 flex gap-2 rounded-lg border border-[#BE123C]/60 bg-[#3B0A18]/60 p-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FDA4AF]" />
          <p className="text-[12px] leading-relaxed text-[#FDA4AF]">{change.reasons[0]}</p>
        </div>
      )}
    </li>
  );
}