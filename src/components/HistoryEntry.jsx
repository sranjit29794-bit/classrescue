import { formatRange, formatTimestamp } from "@/lib/format";
import { HISTORY_STATUS_CLASS } from "@/components/StatusBadge";
import { cn } from "@/lib/utils";

export default function HistoryEntry({ record }) {
  return (
    <li className="cr-panel p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="max-w-2xl text-[13.5px] font-medium leading-relaxed text-[#F8FAFC]">“{record.message}”</p>
        <div className="flex items-center gap-2">
          <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-medium", HISTORY_STATUS_CLASS[record.status])}>{record.status}</span>
          <span className="font-mono text-[10.5px] text-[#94A3B8]">{formatTimestamp(record.timestamp)}</span>
        </div>
      </div>

      <p className="mt-2 font-mono text-[11px] text-[#94A3B8]">
        {record.resource} · {record.resourceType} · {formatRange(record.start, record.end)} · {record.reason}
      </p>

      {record.affected.length ? (
        <ul className="mt-3 space-y-2 border-t border-[#1E293B] pt-3">
          {record.affected.map((change) => (
            <li key={change.entryId} className="text-[12px] leading-relaxed">
              <span className="font-mono text-[11px] text-[#E2E8F0]">
                {change.class} · {change.subject}
              </span>
              {change.after ? (
                <span className="ml-2 text-[#94A3B8]">
                  {formatRange(change.before.start, change.before.end)} {change.before.teacher} {change.before.room}
                  <span className="mx-1.5 text-[#64748B]">→</span>
                  <span className="font-medium text-[#67E8F9]">
                    {formatRange(change.after.start, change.after.end)} {change.after.teacher} {change.after.room}
                  </span>
                </span>
              ) : (
                <span className="ml-2 text-[#FDA4AF]">Unresolved — {change.note}</span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 border-t border-[#1E293B] pt-3 text-[12px] text-[#94A3B8]">
          No class used this resource during the interval. The block is recorded so future searches respect it.
        </p>
      )}
    </li>
  );
}