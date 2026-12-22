import { useMemo, useState } from "react";
import { AlertTriangle, CalendarClock, FilterX, MousePointerClick } from "lucide-react";
import ActionButton from "@/components/ActionButton";
import ClassHistoryDialog from "@/components/ClassHistoryDialog";
import DiffValue from "@/components/DiffValue";
import EmptyState from "@/components/EmptyState";
import Modal from "@/components/Modal";
import Panel, { PanelHeader } from "@/components/Panel";
import Segmented from "@/components/Segmented";
import StatusBadge from "@/components/StatusBadge";
import { DAY_END, DAY_START, ROOM_NAMES, SLOTS, TEACHER_NAMES } from "@/lib/data";
import { formatRange, hourLabel } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useStore } from "@/store/ClassRescueContext";
import { classHistory } from "@/store/selectors";

const VIEWS = [
  { value: "current", label: "Current" },
  { value: "original", label: "Original" },
];

const HOURS = [DAY_START, ...SLOTS.map((s) => s + 1)];
const TOTAL_HOURS = DAY_END - DAY_START;

// Groups overlapping entries into connected clusters and assigns side-by-side lanes.
function layoutTimeline(entries) {
  const sorted = [...entries].sort(
    (a, b) => a.start - b.start || a.end - b.end || a.class.localeCompare(b.class) || a.subject.localeCompare(b.subject)
  );
  const clusters = [];
  let cluster = [];
  let clusterEnd = -Infinity;

  sorted.forEach((entry) => {
    if (!cluster.length || entry.start < clusterEnd) {
      cluster.push(entry);
      clusterEnd = Math.max(clusterEnd, entry.end);
    } else {
      clusters.push(cluster);
      cluster = [entry];
      clusterEnd = entry.end;
    }
  });
  if (cluster.length) clusters.push(cluster);

  const positioned = [];
  let maxLanes = 1;

  clusters.forEach((group) => {
    const laneEnds = [];
    const items = group.map((entry) => {
      let lane = laneEnds.findIndex((end) => end <= entry.start);
      if (lane === -1) {
        lane = laneEnds.length;
        laneEnds.push(entry.end);
      } else {
        laneEnds[lane] = entry.end;
      }
      return { entry, lane };
    });
    const laneCount = Math.max(1, laneEnds.length);
    maxLanes = Math.max(maxLanes, laneCount);
    items.forEach(({ entry, lane }) => {
      positioned.push({ entry, lane, laneCount });
    });
  });

  return { positioned, maxLanes };
}

function FilterSelect({ id, label, value, options, onChange }) {
  return (
    <label htmlFor={id} className="flex flex-col gap-1.5">
      <span className="cr-label">{label}</span>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 rounded-lg border border-border bg-card px-3 text-[14px] text-heading outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
      >
        <option value="all">All</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </label>
  );
}

const CARD_TONE = {
  original: "border-border border-l-[3px] border-l-[#98A2B3] bg-card hover:border-[#98A2B3] hover:bg-surface-subtle",
  modified: "border-[#C7D7FE] border-l-[3px] border-l-[#2457D6] bg-[#EFF4FF]/65 hover:border-primary",
  resolved: "border-[#ABEFC6] border-l-[3px] border-l-[#12B76A] bg-[#ECFDF3]/65 hover:border-[#067647]",
  unresolved: "border-[#FECDCA] border-l-[3px] border-l-[#F04438] bg-[#FEF3F2]/75 hover:border-[#B42318]",
};

export default function Schedule() {
  const { state } = useStore();
  const [view, setView] = useState("current");
  const [sectionFilter, setSectionFilter] = useState("all");
  const [teacherFilter, setTeacherFilter] = useState("all");
  const [roomFilter, setRoomFilter] = useState("all");
  const [selectedEntryId, setSelectedEntryId] = useState(null);

  const sourceEntries = useMemo(() => {
    if (view === "original") {
      return state.original.map((entry) => ({
        ...entry,
        originalStart: entry.start,
        originalTeacher: entry.teacher,
        originalRoom: entry.room,
        status: "original",
        unresolved: false,
        unresolvedReason: "",
      }));
    }
    return state.timetable;
  }, [view, state.original, state.timetable]);

  const sections = useMemo(() => {
    const set = new Set([...state.timetable, ...state.original].map((e) => e.class));
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [state.timetable, state.original]);

  const filteredEntries = useMemo(
    () =>
      sourceEntries.filter((entry) => {
        if (sectionFilter !== "all" && entry.class !== sectionFilter) return false;
        if (teacherFilter !== "all" && entry.teacher !== teacherFilter) return false;
        if (roomFilter !== "all" && entry.room !== roomFilter) return false;
        return true;
      }),
    [sourceEntries, sectionFilter, teacherFilter, roomFilter]
  );

  const { positioned, maxLanes } = useMemo(() => layoutTimeline(filteredEntries), [filteredEntries]);

  const hasFilters = sectionFilter !== "all" || teacherFilter !== "all" || roomFilter !== "all";
  const selectedEntry = selectedEntryId
    ? state.timetable.find((e) => e.id === selectedEntryId) || sourceEntries.find((e) => e.id === selectedEntryId) || null
    : null;
  const entryHistory = selectedEntry
    ? classHistory(state, selectedEntry.class).filter((r) => !r.entryId || r.entryId === selectedEntry.id)
    : [];

  return (
    <div className="space-y-6">
      <div className="cr-enter flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="cr-page-title">Schedule</h2>
          <p className="mt-1 max-w-2xl text-[14px] leading-5 text-muted-foreground">
            One-day timeline from 10 AM to 1 PM. Overlapping sessions sit side by side; click any card for details.
          </p>
        </div>
        <Segmented options={VIEWS} value={view} onChange={setView} label="View" />
      </div>

      <Panel className="p-4 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
          <FilterSelect id="filter-section" label="Section" value={sectionFilter} options={sections} onChange={setSectionFilter} />
          <FilterSelect id="filter-teacher" label="Teacher" value={teacherFilter} options={TEACHER_NAMES} onChange={setTeacherFilter} />
          <FilterSelect id="filter-room" label="Room" value={roomFilter} options={ROOM_NAMES} onChange={setRoomFilter} />
          {hasFilters ? (
            <ActionButton
              variant="ghost"
              size="sm"
              icon={FilterX}
              onClick={() => {
                setSectionFilter("all");
                setTeacherFilter("all");
                setRoomFilter("all");
              }}
              className="h-10"
            >
              Clear filters
            </ActionButton>
          ) : (
            <div className="hidden items-center gap-1.5 pb-2.5 text-[12px] text-muted-foreground lg:flex">
              <MousePointerClick className="h-4 w-4" />
              Click a card to inspect
            </div>
          )}
        </div>
      </Panel>

      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status="original" />
        <StatusBadge status="modified" />
        <StatusBadge status="resolved" />
        <StatusBadge status="unresolved" />
      </div>

      <Panel>
        <PanelHeader
          title={view === "original" ? "Original day timeline" : "Current day timeline"}
          subtitle="10:00 AM – 1:00 PM · Hourly slots"
          action={
            <span className="rounded-full border border-border bg-surface-subtle px-3 py-1 font-mono text-[12px] tabular-nums text-muted-foreground">
              {filteredEntries.length} session{filteredEntries.length === 1 ? "" : "s"}
            </span>
          }
        />

        {filteredEntries.length ? (
          <div className="overflow-x-auto p-4 sm:p-6">
            <div className="flex gap-3 sm:gap-4" style={maxLanes > 2 ? { minWidth: `${maxLanes * 180 + 76}px` } : undefined}>
              <div className="relative h-[480px] w-14 shrink-0 sm:w-16">
                {HOURS.map((hour, index) => {
                  const top = (index / TOTAL_HOURS) * 100;
                  return (
                    <div
                      key={hour}
                      style={{ top: `${top}%` }}
                      className={cn(
                        "absolute right-0 font-mono text-[12px] tabular-nums text-muted-foreground",
                        index === 0 ? "translate-y-0" : index === HOURS.length - 1 ? "-translate-y-full" : "-translate-y-1/2"
                      )}
                    >
                      {hourLabel(hour)}
                    </div>
                  );
                })}
              </div>

              <div className="relative h-[480px] min-w-0 flex-1 rounded-lg border border-border bg-surface-subtle">
                {HOURS.slice(1, -1).map((hour, idx) => (
                  <div
                    key={hour}
                    style={{ top: `${((idx + 1) / TOTAL_HOURS) * 100}%` }}
                    className="pointer-events-none absolute inset-x-0 border-t border-dashed border-border"
                  />
                ))}

                {positioned.map(({ entry, lane, laneCount }) => {
                  const topPct = ((entry.start - DAY_START) / TOTAL_HOURS) * 100;
                  const heightPct = ((entry.end - entry.start) / TOTAL_HOURS) * 100;
                  const leftPct = (lane / laneCount) * 100;
                  const widthPct = 100 / laneCount;
                  const status = entry.status || "original";

                  return (
                    <div
                      key={entry.id}
                      style={{
                        top: `calc(${topPct}% + 4px)`,
                        height: `calc(${heightPct}% - 8px)`,
                        left: `calc(${leftPct}% + 4px)`,
                        width: `calc(${widthPct}% - 8px)`,
                      }}
                      className="absolute"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedEntryId(entry.id)}
                        className={cn(
                          "flex h-full w-full flex-col justify-between rounded-lg border p-3 text-left shadow-card transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35",
                          CARD_TONE[status] || CARD_TONE.original
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[12px] text-foreground">
                                {entry.class}
                              </span>
                              <span className="font-mono text-[12px] tabular-nums text-muted-foreground">
                                {formatRange(entry.start, entry.end)}
                              </span>
                            </div>
                            <p className="mt-1.5 truncate text-[14px] font-semibold leading-5 text-heading">{entry.subject}</p>
                          </div>
                          <StatusBadge status={status} compact className="hidden shrink-0 sm:inline-flex" />
                        </div>

                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-muted-foreground">
                            <span className="truncate font-medium text-foreground">{entry.teacher}</span>
                            <span>·</span>
                            <span className="truncate">{entry.room}</span>
                          </div>
                          <StatusBadge status={status} compact className="shrink-0 sm:hidden" />
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <EmptyState
            icon={CalendarClock}
            title="No matching classes"
            description="No scheduled sessions match the selected section, teacher and room filters."
            action={
              hasFilters ? (
                <ActionButton
                  variant="secondary"
                  size="sm"
                  icon={FilterX}
                  onClick={() => {
                    setSectionFilter("all");
                    setTeacherFilter("all");
                    setRoomFilter("all");
                  }}
                >
                  Clear filters
                </ActionButton>
              ) : null
            }
          />
        )}
      </Panel>

      <Modal
        open={Boolean(selectedEntry)}
        onClose={() => setSelectedEntryId(null)}
        title={selectedEntry ? `${selectedEntry.class} · ${selectedEntry.subject}` : ""}
        subtitle="Original vs current assignment and recorded change history."
      >
        {selectedEntry ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="cr-label">Current status</span>
              <StatusBadge status={selectedEntry.status || "original"} />
            </div>

            {selectedEntry.status === "unresolved" && selectedEntry.unresolvedReason ? (
              <div className="flex gap-2 rounded-lg border border-[#FECDCA] bg-[#FEF3F2] p-3.5 text-[14px] leading-5 text-[#B42318]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{selectedEntry.unresolvedReason}</span>
              </div>
            ) : null}

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-border bg-surface-subtle p-4">
                <p className="cr-label">Original</p>
                <div className="mt-2 space-y-1 font-mono text-[13px] tabular-nums text-muted-foreground">
                  <p>{formatRange(selectedEntry.originalStart, selectedEntry.originalStart + 1)}</p>
                  <p>{selectedEntry.originalTeacher}</p>
                  <p>{selectedEntry.originalRoom}</p>
                </div>
              </div>
              <div className="rounded-lg border border-[#C7D7FE] bg-[#EFF4FF] p-4">
                <p className="cr-label text-primary">Current</p>
                <div className="mt-2 space-y-1 font-mono text-[13px] tabular-nums text-heading">
                  <p>
                    <DiffValue
                      mono
                      changed={selectedEntry.start !== selectedEntry.originalStart}
                      before={formatRange(selectedEntry.originalStart, selectedEntry.originalStart + 1)}
                      after={formatRange(selectedEntry.start, selectedEntry.end)}
                    />
                  </p>
                  <p>
                    <DiffValue
                      mono
                      changed={selectedEntry.teacher !== selectedEntry.originalTeacher}
                      before={selectedEntry.originalTeacher}
                      after={selectedEntry.teacher}
                    />
                  </p>
                  <p>
                    <DiffValue
                      mono
                      changed={selectedEntry.room !== selectedEntry.originalRoom}
                      before={selectedEntry.originalRoom}
                      after={selectedEntry.room}
                    />
                  </p>
                </div>
              </div>
            </div>

            <div>
              <p className="cr-label mb-2.5">Change history</p>
              <ClassHistoryDialog records={entryHistory} />
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
