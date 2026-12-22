import { useState } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import ActionButton from "@/components/ActionButton";
import Panel, { PanelHeader } from "@/components/Panel";
import { CLASSROOM_NAMES, LAB_NAMES, ROOMS, SLOTS, TEACHERS } from "@/lib/data";
import { formatRange } from "@/lib/format";
import { useStore } from "@/store/ClassRescueContext";

function freeText(free) {
  if (!free.length) return "None — existing classes only";
  return free.map(([start, end]) => formatRange(start, end)).join(", ");
}

export default function Settings() {
  const { state, dispatch } = useStore();
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="space-y-5">
      <div className="cr-enter">
        <h2 className="text-[26px] font-semibold leading-tight tracking-tight text-[#0F172A] sm:text-[30px]">Settings</h2>
        <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-[#64748B]">
          The reference data the repair engine works from. Read only: free periods are the only times a resource can receive a new assignment.
        </p>
      </div>

      <Panel>
        <PanelHeader title="Teaching day" subtitle="Fixed demo schedule" />
        <div className="grid gap-3 px-5 py-4 sm:grid-cols-3">
          {SLOTS.map((slot) => (
            <div key={slot} className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5">
              <p className="cr-label">Slot</p>
              <p className="mt-1 font-mono text-[12.5px] text-[#0F172A]">{formatRange(slot, slot + 1)}</p>
            </div>
          ))}
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <PanelHeader title="Teachers" subtitle={`${TEACHERS.length} on the roster`} />
          <ul className="divide-y divide-[#E2E8F0]">
            {TEACHERS.map((teacher) => (
              <li key={teacher.name} className="flex items-center justify-between gap-3 px-5 py-3">
                <span className="font-mono text-[12px] text-[#0F172A]">{teacher.name}</span>
                <span className="text-right font-mono text-[11px] text-[#64748B]">{freeText(teacher.free)}</span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel>
          <PanelHeader title="Rooms" subtitle={`${CLASSROOM_NAMES.length} classrooms, ${LAB_NAMES.length} labs`} />
          <ul className="divide-y divide-[#E2E8F0]">
            {ROOMS.map((room) => (
              <li key={room.name} className="flex items-center justify-between gap-3 px-5 py-3">
                <span className="flex items-center gap-2">
                  <span className="font-mono text-[12px] text-[#0F172A]">{room.name}</span>
                  <span className="rounded-full border border-[#E2E8F0] bg-[#F1F5F9] px-1.5 py-0.5 text-[10px] text-[#475569]">{room.type}</span>
                </span>
                <span className="text-right font-mono text-[11px] text-[#64748B]">{freeText(room.free)}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel className="border-[#FECDD3]">
        <PanelHeader
          title="Reset demo data"
          subtitle="Restores the seed timetable and clears history, blocks and notices."
          action={
            <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 font-mono text-[10.5px] text-[#64748B]">
              {state.disruptions.length} records · {state.blocks.length} blocks
            </span>
          }
        />
        <div className="px-5 py-4">
          {confirming ? (
            <div className="rounded-lg border border-[#FECDD3] bg-[#FFF1F2] p-4">
              <div className="flex gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#BE123C]" />
                <p className="text-[12px] leading-relaxed text-[#334155]">
                  This cannot be undone. The timetable returns to E1-E4 as published, and every block, notice and history record is deleted.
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
              <p className="text-[12px] leading-relaxed text-[#64748B]">Use this before a demo to get back to the original four sessions.</p>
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