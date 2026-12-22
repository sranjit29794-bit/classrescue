import { useState } from "react";
import { MousePointerClick } from "lucide-react";
import Modal from "@/components/Modal";
import Panel, { PanelHeader } from "@/components/Panel";
import Segmented from "@/components/Segmented";
import StatusBadge from "@/components/StatusBadge";
import TimetableGrid from "@/components/TimetableGrid";
import TimetableTable from "@/components/TimetableTable";
import ClassHistoryDialog from "@/components/ClassHistoryDialog";
import { formatDateLabel } from "@/lib/format";
import { useStore } from "@/store/ClassRescueContext";
import { buildGroups, classHistory } from "@/store/selectors";

const VIEWS = [
  { value: "current", label: "Current" },
  { value: "original", label: "Original" },
  { value: "compare", label: "Compare" },
];

const GROUPS = [
  { value: "class", label: "Class" },
  { value: "room", label: "Room" },
  { value: "teacher", label: "Teacher" },
];

export default function Timetable() {
  const { state } = useStore();
  const [view, setView] = useState("current");
  const [groupBy, setGroupBy] = useState("class");
  const [selectedClass, setSelectedClass] = useState(null);

  const groups = buildGroups(state.timetable, state.original, groupBy);
  const tableEntries = view === "original" ? state.original.map((e) => ({ ...e, status: "original" })) : state.timetable;
  const records = selectedClass ? classHistory(state, selectedClass) : [];

  return (
    <div className="space-y-6">
      <div className="cr-enter flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="cr-page-title">Live timetable</h2>
          <p className="mt-1 max-w-2xl text-[14px] leading-5 text-muted-foreground">
            {formatDateLabel(state.activeDate)} · The working schedule, the untouched original, and every field that changed.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Segmented options={VIEWS} value={view} onChange={setView} label="View" />
          <Segmented options={GROUPS} value={groupBy} onChange={setGroupBy} label="Rows" />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status="original" />
        <StatusBadge status="modified" />
        <StatusBadge status="resolved" />
        <StatusBadge status="unresolved" />
        <span className="ml-1 inline-flex items-center gap-1.5 text-[12px] text-muted-foreground">
          <MousePointerClick className="h-4 w-4" /> Click any class for its change history
        </span>
      </div>

      <Panel>
        <PanelHeader
          title={view === "original" ? "Original timetable" : view === "compare" ? "Current vs original" : "Current timetable"}
          subtitle={
            view === "compare"
              ? "Struck values are the original schedule, blue values are what is running now."
              : "Half-open slots: 10-11, 11-12 and 12-1. Classes ending at 11 are not affected by an 11 onward disruption."
          }
        />
        <TimetableGrid groups={groups} mode={view} onEntryClick={(entry) => setSelectedClass(entry.class)} />
      </Panel>

      <Panel>
        <PanelHeader title="Timetable data" subtitle="Every session with its slot, teacher, room and state" />
        <TimetableTable entries={tableEntries} compare={view === "compare"} />
      </Panel>

      <Modal
        open={Boolean(selectedClass)}
        onClose={() => setSelectedClass(null)}
        title={`${selectedClass || ""} change history`}
        subtitle="Every repair this section went through, newest first."
      >
        <ClassHistoryDialog records={records} />
      </Modal>
    </div>
  );
}
