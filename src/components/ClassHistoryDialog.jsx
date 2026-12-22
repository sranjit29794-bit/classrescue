import { History as HistoryIcon } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import { formatRange, formatTimestamp } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function ClassHistoryDialog({ records }) {
  if (!records.length) {
    return (
      <EmptyState
        icon={HistoryIcon}
        title="Untouched class"
        description="This class has not been moved by any disruption yet. It is still on its original schedule."
      />
    );
  }

  return (
    <ul className="space-y-3">
      {records.map((record) => (
        <li key={record.id} className="rounded-lg border border-border bg-surface-subtle p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={cn(
                "rounded-full border px-2.5 py-0.5 text-[12px] font-medium",
                record.status === "resolved"
                  ? "border-[#ABEFC6] bg-[#ECFDF3] text-[#067647]"
                  : "border-[#FECDCA] bg-[#FEF3F2] text-[#B42318]"
              )}
            >
              {record.status === "resolved" ? "Repaired" : "Unresolved"}
            </span>
            <span className="font-mono text-[12px] tabular-nums text-muted-foreground">{formatTimestamp(record.timestamp)}</span>
          </div>
          <p className="mt-2 text-[14px] leading-5 text-foreground">“{record.message}”</p>
          <div className="mt-2 grid gap-1 font-mono text-[12px] tabular-nums text-muted-foreground">
            <span>
              Before: {formatRange(record.before.start, record.before.end)} · {record.before.teacher} · {record.before.room}
            </span>
            {record.after ? (
              <span className="font-medium text-primary">
                After: {formatRange(record.after.start, record.after.end)} · {record.after.teacher} · {record.after.room}
              </span>
            ) : (
              <span className="font-medium text-[#B42318]">{record.note}</span>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
