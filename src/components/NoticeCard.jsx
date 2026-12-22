import { Check, Copy } from "lucide-react";
import ActionButton from "@/components/ActionButton";
import { formatRange, formatTimestamp } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function NoticeCard({ notice, copied, manual, onCopy }) {
  return (
    <li className={cn("cr-panel p-5", notice.superseded && "opacity-60")}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-[#E2E8F0] bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[10.5px] text-[#475569]">{notice.class}</span>
          <h3 className="text-[13.5px] font-semibold tracking-tight text-[#0F172A]">{notice.subject}</h3>
          {notice.superseded ? (
            <span className="rounded-full border border-[#E2E8F0] bg-[#F1F5F9] px-2 py-0.5 text-[10px] text-[#64748B]">Superseded</span>
          ) : null}
        </div>
        <ActionButton size="sm" variant="secondary" icon={copied ? Check : Copy} onClick={() => onCopy(notice)}>
          {copied ? "Copied" : "Copy Notice"}
        </ActionButton>
      </div>

      <p className="mt-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 font-mono text-[11.5px] leading-relaxed text-[#334155]">{notice.text}</p>

      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[10.5px] text-[#64748B]">
        <span>{formatRange(notice.start, notice.end)}</span>
        <span>{notice.teacher}</span>
        <span>{notice.room}</span>
        <span>{formatTimestamp(notice.createdAt)}</span>
      </div>

      {manual ? (
        <div className="mt-3">
          <p className="text-[11px] text-[#B45309]">Clipboard access was blocked. Select the text below and copy it manually.</p>
          <textarea
            readOnly
            autoFocus
            value={notice.text}
            onFocus={(event) => event.target.select()}
            rows={3}
            className="mt-1.5 w-full resize-none rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-2.5 font-mono text-[11.5px] text-[#334155] outline-none"
          />
        </div>
      ) : null}
    </li>
  );
}