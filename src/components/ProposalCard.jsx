import { AlertTriangle, ArrowRight, Check, RotateCcw, X } from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import { formatRange } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function ProposalCard({ change, status }) {
  const resolved = change.status === "resolved";

  return (
    <li className={cn("cr-panel p-5 sm:p-6", !resolved && "border-[#FECDCA]")}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-border bg-surface-subtle px-2 py-0.5 font-mono text-[12px] text-foreground">{change.class}</span>
          <h3 className="cr-section-title">{change.subject}</h3>
          {change.reRepaired ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#FEDF89] bg-[#FFFAEB] px-2.5 py-0.5 text-[12px] font-medium text-[#B54708]">
              <RotateCcw className="h-3 w-3" />
              Re-repaired
            </span>
          ) : null}
        </div>
        <StatusBadge status={status || (resolved ? "modified" : "unresolved")} />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <div className="rounded-lg border border-border bg-surface-subtle p-4">
          <p className="cr-label">Before</p>
          <div className="mt-2 space-y-1 font-mono text-[13px] tabular-nums text-muted-foreground">
            <p>{formatRange(change.before.start, change.before.end)}</p>
            <p>{change.before.teacher}</p>
            <p>{change.before.room}</p>
          </div>
        </div>
        <ArrowRight className="mx-auto hidden h-4 w-4 text-muted-foreground sm:block" />
        <div className={cn("rounded-lg border p-4", resolved ? "border-[#C7D7FE] bg-[#EFF4FF]" : "border-[#FECDCA] bg-[#FEF3F2]")}>
          <p className={cn("cr-label", resolved && "text-primary")}>After</p>
          {resolved ? (
            <div className="mt-2 space-y-1 font-mono text-[13px] tabular-nums text-heading">
              <p>{formatRange(change.after.start, change.after.end)}</p>
              <p>{change.after.teacher}</p>
              <p>{change.after.room}</p>
            </div>
          ) : (
            <p className="mt-2 font-mono text-[13px] text-[#B42318]">No valid replacement</p>
          )}
        </div>
      </div>

      {resolved ? (
        <>
          <ul className="mt-4 space-y-1.5">
            {change.reasons.map((reason) => (
              <li key={reason} className="flex gap-2 text-[14px] leading-5 text-foreground">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#067647]" />
                {reason}
              </li>
            ))}
          </ul>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {change.checks.map((check) => (
              <div
                key={check.label}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-[12px] font-medium",
                  check.pass ? "border-[#ABEFC6] bg-[#ECFDF3] text-[#067647]" : "border-[#FECDCA] bg-[#FEF3F2] text-[#B42318]"
                )}
              >
                {check.pass ? <Check className="h-3.5 w-3.5 shrink-0" /> : <X className="h-3.5 w-3.5 shrink-0" />}
                <span className="truncate">{check.label}</span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="mt-4 flex gap-2 rounded-lg border border-[#FECDCA] bg-[#FEF3F2] p-3.5">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B42318]" />
          <p className="text-[14px] leading-5 text-[#B42318]">{change.reasons[0]}</p>
        </div>
      )}
    </li>
  );
}
