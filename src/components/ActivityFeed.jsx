import { History as HistoryIcon } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import { HISTORY_STATUS_CLASS } from "@/components/StatusBadge";
import { formatRange, formatTimestamp } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function ActivityFeed({ items }) {
  if (!items.length) {
    return (
      <EmptyState
        icon={HistoryIcon}
        title="No activity yet"
        description="Reports you analyse and the repairs you apply will appear here."
      />
    );
  }

  return (
    <ul className="divide-y divide-border">
      {items.map((item) => (
        <li key={item.id} className="flex items-start gap-3 px-6 py-4 transition-colors duration-150 hover:bg-surface-subtle">
          <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-medium text-heading">{item.message}</p>
            <p className="mt-1 font-mono text-[12px] tabular-nums text-muted-foreground">
              {item.resource} · {formatRange(item.start, item.end)} · {formatTimestamp(item.timestamp)}
            </p>
          </div>
          <span className={cn("h-fit shrink-0 rounded-full border px-2.5 py-0.5 text-[12px] font-medium", HISTORY_STATUS_CLASS[item.status])}>
            {item.status}
          </span>
        </li>
      ))}
    </ul>
  );
}
