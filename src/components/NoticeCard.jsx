import { Check, Copy } from "lucide-react";
import ActionButton from "@/components/ActionButton";
import { formatRange, formatTimestamp } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function NoticeCard({ notice, copied, manual, onCopy }) {
  return (
    <li className={cn("cr-panel p-5 sm:p-6", notice.superseded && "opacity-65")}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-border bg-surface-subtle px-2 py-0.5 font-mono text-[12px] text-foreground">{notice.class}</span>
          <h3 className="cr-section-title">{notice.subject}</h3>
          {notice.superseded ? (
            <span className="rounded-full border border-border bg-surface-subtle px-2.5 py-0.5 text-[12px] text-muted-foreground">Superseded</span>
          ) : null}
        </div>
        <ActionButton size="sm" variant="secondary" icon={copied ? Check : Copy} onClick={() => onCopy(notice)}>
          {copied ? "Copied" : "Copy Notice"}
        </ActionButton>
      </div>

      <p className="mt-3 rounded-lg border border-border bg-surface-subtle p-4 font-mono text-[13px] leading-5 text-heading">{notice.text}</p>

      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[12px] tabular-nums text-muted-foreground">
        <span>{formatRange(notice.start, notice.end)}</span>
        <span>{notice.teacher}</span>
        <span>{notice.room}</span>
        <span>{formatTimestamp(notice.createdAt)}</span>
      </div>

      {manual ? (
        <div className="mt-3">
          <p className="text-[12px] text-[#B54708]">Clipboard access was blocked. Select the text below and copy it manually.</p>
          <textarea
            readOnly
            autoFocus
            value={notice.text}
            onFocus={(event) => event.target.select()}
            rows={3}
            className="mt-2 w-full resize-none rounded-lg border border-[#FEDF89] bg-[#FFFAEB] p-3 font-mono text-[13px] text-heading outline-none"
          />
        </div>
      ) : null}
    </li>
  );
}
