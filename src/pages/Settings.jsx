import { useState } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import ActionButton from "@/components/ActionButton";
import Panel, { PanelHeader } from "@/components/Panel";
import { CLASSROOM_NAMES, LAB_NAMES, ROOMS, SLOTS, TEACHERS } from "@/lib/data";
import { formatDateLabel, formatRange } from "@/lib/format";
import { useStore } from "@/store/ClassRescueContext";

function freeText(free) {
  if (!free.length) return "None — existing classes only";
  return free.map(([start, end]) => formatRange(start, end)).join(", ");
}

export default function Settings() {
  const { state, dispatch } = useStore();
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="space-y-6">
      <div className="cr-enter">
        <h2 className="cr-page-title">Settings</h2>
        <p className="mt-1 max-w-2xl text-[14px] leading-5 text-muted-foreground">
          {formatDateLabel(state.activeDate)} · The reference data the repair engine works from. Free periods are the only times a resource can receive
          a new assignment.
        </p>
      </div>

      <Panel>
        <PanelHeader title="Teaching day" subtitle="Fixed demo schedule" />
        <div className="grid gap-4 p-5 sm:grid-cols-3 sm:p-6">
          {SLOTS.map((slot) => (
            <div key={slot} className="rounded-lg border border-border bg-surface-subtle px-4 py-3">
              <p className="cr-label">Slot</p>
              <p className="mt-1 font-mono text-[14px] tabular-nums text-heading">{formatRange(slot, slot + 1)}</p>
            </div>
          ))}
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <PanelHeader title="Teachers" subtitle={`${TEACHERS.length} on the roster`} />
          <ul className="divide-y divide-border">
            {TEACHERS.map((teacher) => (
              <li key={teacher.name} className="flex items-center justify-between gap-3 px-6 py-3.5">
                <span className="font-mono text-[13px] font-medium text-heading">{teacher.name}</span>
                <span className="text-right font-mono text-[12px] tabular-nums text-muted-foreground">{freeText(teacher.free)}</span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel>
          <PanelHeader title="Rooms" subtitle={`${CLASSROOM_NAMES.length} classrooms, ${LAB_NAMES.length} labs`} />
          <ul className="divide-y divide-border">
            {ROOMS.map((room) => (
              <li key={room.name} className="flex items-center justify-between gap-3 px-6 py-3.5">
                <span className="flex items-center gap-2">
                  <span className="font-mono text-[13px] font-medium text-heading">{room.name}</span>
                  <span className="rounded-full border border-border bg-surface-subtle px-2 py-0.5 text-[12px] text-foreground">{room.type}</span>
                </span>
                <span className="text-right font-mono text-[12px] tabular-nums text-muted-foreground">{freeText(room.free)}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel className="border-[#FECDCA]">
        <PanelHeader
          title="Reset demo data"
          subtitle="Restores the seed timetable and clears all dates, history, blocks and notices."
          action={
            <span className="rounded-full border border-border bg-surface-subtle px-3 py-1 font-mono text-[12px] tabular-nums text-muted-foreground">
              {state.disruptions.length} records · {state.blocks.length} blocks
            </span>
          }
        />
        <div className="px-6 py-4">
          {confirming ? (
            <div className="rounded-lg border border-[#FECDCA] bg-[#FEF3F2] p-4">
              <div className="flex gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B42318]" />
                <p className="text-[14px] leading-5 text-heading">
                  This cannot be undone. Every saved date is cleared, the timetable returns to E1-E4 as published, and all blocks, notices and history
                  records are deleted.
                </p>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <ActionButton
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    dispatch({ type: "reset" });
                    setConfirming(false);
                  }}
                >
                  Yes, reset everything
                </ActionButton>
                <ActionButton variant="ghost" size="sm" onClick={() => setConfirming(false)}>
                  Cancel
                </ActionButton>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[14px] leading-5 text-muted-foreground">Use this before a demo to get back to the original four sessions.</p>
              <ActionButton variant="secondary" size="sm" icon={RotateCcw} onClick={() => setConfirming(true)}>
                Reset Demo Data
              </ActionButton>
            </div>
          )}
        </div>
      </Panel>
    </div>
  );
}
