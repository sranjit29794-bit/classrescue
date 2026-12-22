import { Fragment } from "react";
import { SLOTS } from "@/lib/data";
import { formatRange } from "@/lib/format";
import EntryChip from "@/components/EntryChip";

export default function TimetableGrid({ groups, mode = "current", onEntryClick, compact = false }) {
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[680px] p-4 sm:p-5">
        <div className="grid grid-cols-[148px_repeat(3,minmax(0,1fr))] gap-2">
          <div />
          {SLOTS.map((slot) => (
            <div key={slot} className="rounded-md bg-[#F8FAFC] px-2 py-1.5 pl-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#64748B]">
              {formatRange(slot, slot + 1)}
            </div>
          ))}

          {groups.map((group) => (
            <Fragment key={group.key}>
              <div className="flex flex-col justify-center gap-0.5 py-2 pr-2">
                <span className="truncate text-[13px] font-semibold text-[#0F172A]">{group.label}</span>
                <span className="truncate text-[10px] text-[#94A3B8]">{group.sub}</span>
              </div>

              {SLOTS.map((slot) => {
                const current = group.entries.find((e) => e.start === slot);
                const original = group.original.find((e) => e.start === slot);
                const identical =
                  current && original && current.id === original.id && current.teacher === original.teacher && current.room === original.room;

                if (mode === "original") {
                  return <EntryChip key={slot} entry={original} compact={compact} />;
                }

                if (mode === "compare") {
                  if (current && identical) {
                    return (
                      <EntryChip
                        key={slot}
                        entry={current}
                        compact={compact}
                        onClick={onEntryClick && current ? () => onEntryClick(current) : undefined}
                      />
                    );
                  }
                  return (
                    <div key={slot} className="flex flex-col gap-1.5">
                      {current ? (
                        <EntryChip entry={current} compact={compact} onClick={onEntryClick ? () => onEntryClick(current) : undefined} />
                      ) : null}
                      {original ? <EntryChip entry={original} variant="original" compact={compact} /> : null}
                      {!current && !original ? (
                        <div aria-hidden="true" className="min-h-[78px] rounded-lg border border-dashed border-[#E2E8F0] bg-[#F8FAFC]/70" />
                      ) : null}
                    </div>
                  );
                }

                return (
                  <EntryChip
                    key={slot}
                    entry={current}
                    compact={compact}
                    onClick={onEntryClick && current ? () => onEntryClick(current) : undefined}
                  />
                );
              })}
            </Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}