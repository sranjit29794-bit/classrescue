import { cn } from "@/lib/utils";

export default function DiffValue({ before, after, changed, mono = false, className }) {
  if (!changed) {
    return <span className={cn(mono && "font-mono text-[13px] tabular-nums", className)}>{after}</span>;
  }
  return (
    <span className={cn("inline-flex flex-wrap items-center gap-1.5", className)}>
      <s className={cn("text-muted-foreground", mono && "font-mono text-[12px] tabular-nums")}>{before}</s>
      <span className={cn("font-semibold text-primary", mono && "font-mono text-[13px] tabular-nums")}>{after}</span>
    </span>
  );
}
