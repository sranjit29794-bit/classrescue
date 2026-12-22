import { cn } from "@/lib/utils";
import StatusBadge from "@/components/StatusBadge";

export default function EntryChip({ entry, onClick, variant = "current", compact = false }) {
  if (!entry) {
    return <div aria-hidden="true" className="h-full min-h-[78px] rounded-lg border border-dashed border-[#E2E8F0] bg-[#F8FAFC]/70" />;
  }

  const Tag = onClick ? "button" : "div";

  return (
    <Tag
      {...(onClick ? { type: "button", onClick } : {})}
      className={cn(
        "group flex h-full min-h-[78px] w-full flex-col gap-0.5 rounded-lg border p-2.5 text-left transition-colors duration-150",
        variant === "original" ? "border-[#E2E8F0] bg-[#F8FAFC]" : "border-[#E2E8F0] bg-white",
        onClick && "hover:border-[#93C5FD] hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/30",
        entry.status === "unresolved" && "border-[#FECDD3] bg-[#FFF1F2] hover:border-[#FDA4AF]",
        entry.status === "modified" && "border-[#A5F3FC]",
        entry.status === "resolved" && "border-[#A7F3D0]"
      )}
    >
      <span className={cn("truncate text-[12px] font-semibold leading-tight", variant === "original" ? "text-[#94A3B8] line-through" : "text-[#0F172A]")}>
        {entry.subject}
      </span>
      <span className={cn("truncate font-mono text-[10.5px] leading-tight", variant === "original" ? "text-[#94A3B8]" : "text-[#475569]")}>{entry.teacher}</span>
      <span className={cn("truncate font-mono text-[10.5px] leading-tight", variant === "original" ? "text-[#94A3B8]" : "text-[#64748B]")}>{entry.room}</span>
      {!compact && variant !== "original" ? (
        <span className="mt-auto pt-1.5">
          <StatusBadge status={entry.status} compact />
        </span>
      ) : null}
    </Tag>
  );
}