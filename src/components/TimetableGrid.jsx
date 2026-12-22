import { Fragment } from "react";
import { SLOTS } from "@/lib/data";
import { formatRange } from "@/lib/format";
import EntryChip from "@/components/EntryChip";

export default function TimetableGrid({ groups, mode = "current", onEntryClick, compact = false }) {
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[680px] p-4 sm:p-6">
        <div className="grid grid-cols-[156px_repeat(3,minmax(0,1fr))] gap-3">
          <div />
          {SLOTS.map((slot) => (
            <div key={slot} className="rounded-lg bg-surface-subtle px-3 py-2 font-mono text-[12px] font-medium tabular-nums text-muted-foreground">
              {formatRange(slot, slot + 1)}
            </div>
          ))}

          {groups.map((group) => (
            <Fragment key={group.key}>
              <div className="flex flex-col justify-center gap-0.5 py-2 pr-2">
                <span className="truncate text-[14px] font-semibold text-heading">{group.label}</span>
                <span className="truncate text-[12px] text-muted-foreground">{group.sub}</span>
              </div>

              {SLOTS.map((slot) => {
                const current = group.entries.find((e) => e.start === slot);
                const original = group.original.find((e) => e.start === slot);
                const identical =
                  current && original && current.id === original.id && current.teacher === original.teacher && current.room === original.room;

                if (mode === "original") {
                  return (
                    <EntryChip
                      key={slot}
                      entry={original}
                      compact={compact}
                      onClick={onEntryClick && original ? () => onEntryClick(original) : undefined}
                    />
                  );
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
                    <div key={slot} className="flex flex-col gap-2">
                      {current ? (
                        <EntryChip entry={current} compact={compact} onClick={onEntryClick ? () => onEntryClick(current) : undefined} />
                      ) : null}
                      {original ? <EntryChip entry={original} variant="original" compact={compact} /> : null}
                      {!current && !original ? (
                        <div aria-hidden="true" className="min-h-[88px] rounded-lg border border-dashed border-border bg-surface-subtle/80" />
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
