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
    <ul className="divide-y divide-[#1E293B]">
      {items.map((item) => (
        <li key={item.id} className="flex gap-3 px-5 py-3.5 transition-colors duration-150 hover:bg-[#162033]/70">
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6]" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12.5px] font-medium text-[#F1F5F9]">{item.message}</p>
            <p className="mt-1 font-mono text-[10.5px] text-[#94A3B8]">
              {item.resource} · {formatRange(item.start, item.end)} · {formatTimestamp(item.timestamp)}
            </p>
          </div>
          <span className={cn("h-fit shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium", HISTORY_STATUS_CLASS[item.status])}>
            {item.status}
          </span>
        </li>
      ))}
    </ul>
  );
}