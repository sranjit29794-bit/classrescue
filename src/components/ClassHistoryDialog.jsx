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
        <li key={record.id} className="rounded-lg border border-[#1E293B] bg-[#0D1424] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={cn(
                "rounded-full border px-2 py-0.5 text-[10px] font-medium",
                record.status === "resolved"
                  ? "border-[#047857]/60 bg-[#062C22]/70 text-[#6EE7B7]"
                  : "border-[#BE123C]/60 bg-[#3B0A18]/60 text-[#FDA4AF]"
              )}
            >
              {record.status === "resolved" ? "Repaired" : "Unresolved"}
            </span>
            <span className="font-mono text-[10.5px] text-[#94A3B8]">{formatTimestamp(record.timestamp)}</span>
          </div>
          <p className="mt-2 text-[12px] leading-relaxed text-[#CBD5E1]">“{record.message}”</p>
          <div className="mt-2 grid gap-1 font-mono text-[11px] text-[#94A3B8]">
            <span>
              Before: {formatRange(record.before.start, record.before.end)} · {record.before.teacher} · {record.before.room}
            </span>
            {record.after ? (
              <span className="text-[#67E8F9]">
                After: {formatRange(record.after.start, record.after.end)} · {record.after.teacher} · {record.after.room}
              </span>
            ) : (
              <span className="text-[#FDA4AF]">{record.note}</span>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}