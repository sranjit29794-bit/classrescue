import { cn } from "@/lib/utils";
import StatusBadge from "@/components/StatusBadge";

const LEFT_ACCENT = {
  original: "border-l-[3px] border-l-[#98A2B3] bg-card",
  modified: "border-l-[3px] border-l-[#2457D6] bg-[#EFF4FF]/55",
  resolved: "border-l-[3px] border-l-[#12B76A] bg-[#ECFDF3]/55",
  unresolved: "border-l-[3px] border-l-[#F04438] bg-[#FEF3F2]/70",
};

export default function EntryChip({ entry, onClick, variant = "current", compact = false }) {
  if (!entry) {
    return <div aria-hidden="true" className="h-full min-h-[88px] rounded-lg border border-dashed border-border bg-surface-subtle/80" />;
  }

  const Tag = onClick ? "button" : "div";
  const status = entry.status || "original";

  return (
    <Tag
      {...(onClick ? { type: "button", onClick } : {})}
      className={cn(
        "group flex h-full min-h-[88px] w-full flex-col gap-1 rounded-lg border border-border p-3 text-left transition-colors duration-150",
        variant === "original" ? "border-l-[3px] border-l-[#D0D5DD] bg-surface-subtle" : LEFT_ACCENT[status] || LEFT_ACCENT.original,
        onClick && "hover:border-[#98A2B3] hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
      )}
    >
      <span className={cn("truncate text-[14px] font-semibold leading-5", variant === "original" ? "text-muted-foreground line-through" : "text-heading")}>
        {entry.subject}
      </span>
      <span className={cn("truncate text-[12px] leading-4", variant === "original" ? "text-muted-foreground" : "text-foreground")}>
        {entry.teacher} · {entry.room}
      </span>
      {!compact && variant !== "original" ? (
        <span className="mt-auto pt-1.5">
          <StatusBadge status={status} compact />
        </span>
      ) : null}
    </Tag>
  );
}
