import { Check, Copy } from "lucide-react";
import ActionButton from "@/components/ActionButton";
import { formatRange, formatTimestamp } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function NoticeCard({ notice, copied, manual, onCopy }) {
  return (
    <li className={cn("cr-panel p-5", notice.superseded && "opacity-60")}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-[#334155] bg-[#0D1424] px-1.5 py-0.5 font-mono text-[10.5px] text-[#CBD5E1]">{notice.class}</span>
          <h3 className="text-[13.5px] font-semibold tracking-tight text-[#F8FAFC]">{notice.subject}</h3>
          {notice.superseded ? (
            <span className="rounded-full border border-[#334155] bg-[#1E293B]/70 px-2 py-0.5 text-[10px] text-[#94A3B8]">Superseded</span>
          ) : null}
        </div>
        <ActionButton size="sm" variant="secondary" icon={copied ? Check : Copy} onClick={() => onCopy(notice)}>
          {copied ? "Copied" : "Copy Notice"}
        </ActionButton>
      </div>

      <p className="mt-3 rounded-lg border border-[#1E293B] bg-[#0D1424] p-3 font-mono text-[11.5px] leading-relaxed text-[#E2E8F0]">{notice.text}</p>

      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[10.5px] text-[#94A3B8]">
        <span>{formatRange(notice.start, notice.end)}</span>
        <span>{notice.teacher}</span>
        <span>{notice.room}</span>
        <span>{formatTimestamp(notice.createdAt)}</span>
      </div>

      {manual ? (
        <div className="mt-3">
          <p className="text-[11px] text-[#FCD34D]">Clipboard access was blocked. Select the text below and copy it manually.</p>
          <textarea
            readOnly
            autoFocus
            value={notice.text}
            onFocus={(event) => event.target.select()}
            rows={3}
            className="mt-1.5 w-full resize-none rounded-lg border border-[#B45309]/60 bg-[#451A03]/40 p-2.5 font-mono text-[11.5px] text-[#F1F5F9] outline-none"
          />
        </div>
      ) : null}
    </li>
  );
}