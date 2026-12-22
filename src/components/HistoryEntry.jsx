import { formatDateLabel, formatRange, formatTimestamp } from "@/lib/format";
import { HISTORY_STATUS_CLASS } from "@/components/StatusBadge";
import { cn } from "@/lib/utils";

export default function HistoryEntry({ record }) {
  return (
    <li className="cr-panel p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          {record.date ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[12px] font-medium tabular-nums text-primary">{formatDateLabel(record.date)}</span>
              {record.sample ? (
                <span className="rounded-full border border-[#C7D7FE] bg-[#EFF4FF] px-2 py-0.5 text-[12px] font-medium text-[#1D4ED8]">
                  Sample data
                </span>
              ) : null}
            </div>
          ) : null}
          <p className="max-w-2xl text-[14px] font-semibold leading-6 text-heading">“{record.message}”</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn("rounded-full border px-2.5 py-0.5 text-[12px] font-medium", HISTORY_STATUS_CLASS[record.status])}>{record.status}</span>
          <span className="font-mono text-[12px] tabular-nums text-muted-foreground">{formatTimestamp(record.timestamp)}</span>
        </div>
      </div>

      <p className="mt-2 font-mono text-[12px] tabular-nums text-muted-foreground">
        {record.resource} · {record.resourceType} · {formatRange(record.start, record.end)} · {record.reason}
      </p>

      {record.affected.length ? (
        <ul className="mt-4 space-y-2 border-t border-border pt-4">
          {record.affected.map((change) => (
            <li key={change.entryId} className="text-[14px] leading-5">
              <span className="font-medium text-heading">
                {change.class} · {change.subject}
              </span>
              {change.after ? (
                <span className="ml-2 text-muted-foreground">
                  {formatRange(change.before.start, change.before.end)} {change.before.teacher} {change.before.room}
                  <span className="mx-1.5 text-muted-foreground">→</span>
                  <span className="font-medium text-primary">
                    {formatRange(change.after.start, change.after.end)} {change.after.teacher} {change.after.room}
                  </span>
                </span>
              ) : (
                <span className="ml-2 font-medium text-[#B42318]">Unresolved — {change.note}</span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 border-t border-border pt-4 text-[14px] text-muted-foreground">
          No class used this resource during the interval. The block is recorded so future searches respect it.
        </p>
      )}
    </li>
  );
}
