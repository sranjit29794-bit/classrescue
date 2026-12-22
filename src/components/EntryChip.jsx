import { cn } from "@/lib/utils";
import StatusBadge from "@/components/StatusBadge";

export default function EntryChip({ entry, onClick, variant = "current", compact = false }) {
  if (!entry) {
    return <div aria-hidden="true" className="h-full min-h-[78px] rounded-lg border border-dashed border-[#1E293B] bg-[#0B1120]/60" />;
  }

  const Tag = onClick ? "button" : "div";

  return (
    <Tag
      {...(onClick ? { type: "button", onClick } : {})}
      className={cn(
        "group flex h-full min-h-[78px] w-full flex-col gap-0.5 rounded-lg border p-2.5 text-left transition-colors duration-150",
        variant === "original" ? "border-[#1E293B] bg-[#0B1120]" : "border-[#1E293B] bg-[#162033]",
        onClick && "hover:border-[#3B82F6]/60 hover:bg-[#1B273E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]/40",
        entry.status === "unresolved" && "border-[#BE123C]/70 bg-[#3B0A18]/70 hover:border-[#FB7185]/70",
        entry.status === "modified" && "border-[#0E7490]/70 bg-[#083344]/40",
        entry.status === "resolved" && "border-[#047857]/70 bg-[#062C22]/40"
      )}
    >
      <span className={cn("truncate text-[12px] font-semibold leading-tight", variant === "original" ? "text-[#64748B] line-through" : "text-[#F8FAFC]")}>
        {entry.subject}
      </span>
      <span className={cn("truncate font-mono text-[10.5px] leading-tight", variant === "original" ? "text-[#64748B]" : "text-[#CBD5E1]")}>{entry.teacher}</span>
      <span className={cn("truncate font-mono text-[10.5px] leading-tight", variant === "original" ? "text-[#475569]" : "text-[#94A3B8]")}>{entry.room}</span>
      {!compact && variant !== "original" ? (
        <span className="mt-auto pt-1.5">
          <StatusBadge status={entry.status} compact />
        </span>
      ) : null}
    </Tag>
  );
}