import { formatRange, formatTimestamp } from "@/lib/format";
import { HISTORY_STATUS_CLASS } from "@/components/StatusBadge";
import { cn } from "@/lib/utils";

export default function HistoryEntry({ record }) {
  return (
    <li className="cr-panel p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="max-w-2xl text-[13.5px] font-medium leading-relaxed text-[#0F172A]">“{record.message}”</p>
        <div className="flex items-center gap-2">
          <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-medium", HISTORY_STATUS_CLASS[record.status])}>{record.status}</span>
          <span className="font-mono text-[10.5px] text-[#64748B]">{formatTimestamp(record.timestamp)}</span>
        </div>
      </div>

      <p className="mt-2 font-mono text-[11px] text-[#64748B]">
        {record.resource} · {record.resourceType} · {formatRange(record.start, record.end)} · {record.reason}
      </p>

      {record.affected.length ? (
        <ul className="mt-3 space-y-2 border-t border-[#E2E8F0] pt-3">
          {record.affected.map((change) => (
            <li key={change.entryId} className="text-[12px] leading-relaxed">
              <span className="font-mono text-[11px] text-[#334155]">
                {change.class} · {change.subject}
              </span>
              {change.after ? (
                <span className="ml-2 text-[#64748B]">
                  {formatRange(change.before.start, change.before.end)} {change.before.teacher} {change.before.room}
                  <span className="mx-1.5 text-[#94A3B8]">→</span>
                  <span className="font-medium text-[#0E7490]">
                    {formatRange(change.after.start, change.after.end)} {change.after.teacher} {change.after.room}
                  </span>
                </span>
              ) : (
                <span className="ml-2 text-[#BE123C]">Unresolved — {change.note}</span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 border-t border-[#E2E8F0] pt-3 text-[12px] text-[#64748B]">
          No class used this resource during the interval. The block is recorded so future searches respect it.
        </p>
      )}
    </li>
  );
}