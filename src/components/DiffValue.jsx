import { cn } from "@/lib/utils";

export default function DiffValue({ before, after, changed, mono = false, className }) {
  if (!changed) {
    return <span className={cn(mono && "font-mono text-[12px]", className)}>{after}</span>;
  }
  return (
    <span className={cn("inline-flex flex-wrap items-center gap-1.5", className)}>
      <s className={cn("text-[#64748B]", mono && "font-mono text-[11px]")}>{before}</s>
      <span className={cn("font-medium text-[#67E8F9]", mono && "font-mono text-[12px]")}>{after}</span>
    </span>
  );
}