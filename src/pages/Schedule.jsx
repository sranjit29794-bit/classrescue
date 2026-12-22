import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { AlertTriangle, CalendarClock, CheckCircle2, ChevronLeft, ChevronRight, FilterX, MousePointerClick, UserX } from "lucide-react";
import ActionButton from "@/components/ActionButton";
import ClassHistoryDialog from "@/components/ClassHistoryDialog";
import DiffValue from "@/components/DiffValue";
import EmptyState from "@/components/EmptyState";
import Modal from "@/components/Modal";
import Panel, { PanelHeader } from "@/components/Panel";
import Segmented from "@/components/Segmented";
import StatusBadge from "@/components/StatusBadge";
import { DAY_END, DAY_START, ROOM_NAMES, SLOTS, TEACHER_NAMES, teacherByName } from "@/lib/data";
import { formatDateLabel, formatMonthYear, formatRange, hourLabel, parseDateKey, toDateKey, todayDateKey } from "@/lib/format";
import { parseDisruption } from "@/lib/parser";
import { analyzeImpact } from "@/lib/scheduler";
import { cn } from "@/lib/utils";
import { useStore } from "@/store/ClassRescueContext";
import { isDayChanged, makeId } from "@/store/reducer";
import { classHistory } from "@/store/selectors";

const VIEWS = [
  { value: "current", label: "Current" },
  { value: "original", label: "Original" },
];

const HOURS = [DAY_START, ...SLOTS.map((s) => s + 1)];
const TOTAL_HOURS = DAY_END - DAY_START;
const CALENDAR_WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const FROM_HOURS = [10, 11, 12];
const TO_HOURS = [11, 12, 13];

function buildMonthCells(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const startOffset = (firstDay.getDay() + 6) % 7; // Monday = 0
  const cells = [];
  for (let i = 0; i < startOffset; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(toDateKey(new Date(year, monthIndex, day)));
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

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

function FilterSelect({ id, label, value, options, onChange, includeAll = true }) {
  return (
    <label htmlFor={id} className="flex flex-col gap-1.5">
      <span className="cr-label">{label}</span>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 rounded-lg border border-border bg-card px-3 text-[14px] text-heading outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
      >
        {includeAll ? <option value="all">All</option> : null}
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
  const { state, dispatch } = useStore();
  const navigate = useNavigate();

  const [view, setView] = useState("current");
  const [sectionFilter, setSectionFilter] = useState("all");
  const [teacherFilter, setTeacherFilter] = useState("all");
  const [roomFilter, setRoomFilter] = useState("all");
  const [selectedEntryId, setSelectedEntryId] = useState(null);

  const today = todayDateKey();
  const activeParsedDate = parseDateKey(state.activeDate) || new Date();
  const [calendarMonth, setCalendarMonth] = useState({
    year: activeParsedDate.getFullYear(),
    month: activeParsedDate.getMonth(),
  });

  useEffect(() => {
    const parsed = parseDateKey(state.activeDate);
    if (!parsed) return;
    setCalendarMonth({ year: parsed.getFullYear(), month: parsed.getMonth() });
  }, [state.activeDate]);

  // Faculty updates state
  const [faculty, setFaculty] = useState(TEACHER_NAMES[0]);
  const [fromHour, setFromHour] = useState(11);
  const [toHour, setToHour] = useState(13);
  const [facultyFeedback, setFacultyFeedback] = useState(null);

  useEffect(() => {
    setFacultyFeedback(null);
  }, [state.activeDate, faculty, fromHour, toHour]);

  const monthCells = useMemo(() => buildMonthCells(calendarMonth.year, calendarMonth.month), [calendarMonth.year, calendarMonth.month]);
  const activeDateChanged = isDayChanged(state);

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

  const facultyProfile = teacherByName(faculty);
  const facultyClasses = useMemo(
    () => [...state.timetable].filter((e) => e.teacher === faculty).sort((a, b) => a.start - b.start),
    [state.timetable, faculty]
  );

  function shiftMonth(delta) {
    setCalendarMonth((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  }

  function selectDate(dateKey) {
    dispatch({ type: "set-date", date: dateKey });
    setSelectedEntryId(null);
  }

  function handleFromChange(nextFrom) {
    const val = Number(nextFrom);
    setFromHour(val);
    if (toHour <= val) setToHour(val + 1);
  }

  function handleMarkUnavailable(event) {
    event.preventDefault();
    if (toHour <= fromHour) {
      setFacultyFeedback({ type: "error", text: "End time must be after start time." });
      return;
    }
    const sentence = `${faculty} is unavailable from ${hourLabel(fromHour)} to ${hourLabel(toHour)}.`;
    const parsed = parseDisruption(sentence);
    if (parsed.clarification) {
      setFacultyFeedback({ type: "error", text: parsed.clarification });
      return;
    }
    const impact = analyzeImpact({ timetable: state.timetable, blocks: state.blocks, disruption: parsed });
    if (impact.changes.length > 0) {
      dispatch({
        type: "set-proposal",
        proposal: {
          id: makeId("proposal"),
          disruptionId: makeId("disruption"),
          disruption: parsed,
          block: impact.block,
          changes: impact.changes,
          proposedTimetable: impact.proposedTimetable,
          createdAt: Date.now(),
        },
      });
      navigate({ to: "/recommendations" });
      return;
    }

    dispatch({ type: "record-no-impact", disruption: parsed, at: Date.now() });
    setFacultyFeedback({
      type: "success",
      text: `No class uses ${faculty} during ${formatRange(fromHour, toHour)} on ${formatDateLabel(state.activeDate)}. Block recorded.`,
    });
  }

  return (
    <div className="space-y-6">
      <div className="cr-enter flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="cr-page-title">Schedule</h2>
            <span
              className={cn(
                "rounded-full border px-2.5 py-0.5 text-[12px] font-medium",
                state.sample
                  ? "border-[#C7D7FE] bg-[#EFF4FF] text-[#1D4ED8]"
                  : activeDateChanged
                    ? "border-[#C7D7FE] bg-[#EFF4FF] text-[#1D4ED8]"
                    : "border-border bg-[#F2F4F7] text-foreground"
              )}
            >
              {state.sample ? "Sample data" : activeDateChanged ? "Modified schedule" : "Default timetable"}
            </span>
          </div>
          <p className="mt-1 max-w-2xl text-[14px] leading-5 text-muted-foreground">
            {formatDateLabel(state.activeDate)} · Select any date, view faculty load, or inspect the 10 AM–1 PM timeline.
          </p>
        </div>
        <Segmented options={VIEWS} value={view} onChange={setView} label="View" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        {/* Month Calendar */}
        <Panel>
          <PanelHeader
            title={formatMonthYear(calendarMonth.year, calendarMonth.month)}
            subtitle="Dates with changes show a dot"
            action={
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() => shiftMonth(-1)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-surface-subtle"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => selectDate(today)}
                  className="h-8 rounded-lg border border-border bg-card px-2.5 text-[12px] font-medium text-heading transition-colors hover:bg-surface-subtle"
                >
                  Today
                </button>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() => shiftMonth(1)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-surface-subtle"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            }
          />
          <div className="p-4">
            <div className="grid grid-cols-7 gap-1 text-center">
              {CALENDAR_WEEKDAYS.map((day) => (
                <div key={day} className="py-1 text-[12px] font-medium text-muted-foreground">
                  {day}
                </div>
              ))}
              {monthCells.map((dateKey, idx) => {
                if (!dateKey) return <div key={`empty-${idx}`} className="h-10" />;
                const isSelected = dateKey === state.activeDate;
                const isToday = dateKey === today;
                const changed = isSelected ? activeDateChanged : isDayChanged(state.days[dateKey]);
                const dayNum = Number(dateKey.slice(8, 10));

                return (
                  <button
                    key={dateKey}
                    type="button"
                    onClick={() => selectDate(dateKey)}
                    aria-label={formatDateLabel(dateKey)}
                    aria-pressed={isSelected}
                    className={cn(
                      "relative flex h-10 flex-col items-center justify-center rounded-lg text-[13px] font-medium tabular-nums transition-colors duration-150",
                      isSelected
                        ? "bg-primary text-primary-foreground"
                        : isToday
                          ? "border border-primary/50 bg-[#EFF4FF]/60 text-heading hover:bg-[#EFF4FF]"
                          : "text-heading hover:bg-surface-subtle"
                    )}
                  >
                    <span>{dayNum}</span>
                    {changed ? (
                      <span
                        aria-hidden="true"
                        className={cn("mt-0.5 h-1.5 w-1.5 rounded-full", isSelected ? "bg-white" : "bg-primary")}
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        </Panel>

        {/* Faculty Updates */}
        <Panel className="flex flex-col">
          <PanelHeader
            title="Faculty updates"
            subtitle={`Classes and free periods on ${formatDateLabel(state.activeDate)}`}
          />
          <div className="flex-1 space-y-5 p-5 sm:p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <FilterSelect
                id="faculty-view-select"
                label="Faculty view"
                value={faculty}
                options={TEACHER_NAMES}
                onChange={setFaculty}
                includeAll={false}
              />
              <div className="rounded-lg border border-border bg-surface-subtle px-4 py-2.5">
                <p className="cr-label">Free periods</p>
                <p className="mt-1 font-mono text-[13px] tabular-nums text-heading">
                  {facultyProfile?.free.length
                    ? facultyProfile.free.map(([s, e]) => formatRange(s, e)).join(", ")
                    : "None — existing classes only"}
                </p>
              </div>
            </div>

            <div>
              <p className="cr-label mb-2">Assigned classes ({facultyClasses.length})</p>
              {facultyClasses.length ? (
                <ul className="grid gap-2 sm:grid-cols-2">
                  {facultyClasses.map((entry) => (
                    <li
                      key={entry.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface-subtle px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-semibold text-heading">
                          {entry.class} · {entry.subject}
                        </p>
                        <p className="font-mono text-[12px] tabular-nums text-muted-foreground">
                          {formatRange(entry.start, entry.end)} · {entry.room}
                        </p>
                      </div>
                      <StatusBadge status={entry.status || "original"} compact />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="rounded-lg border border-dashed border-border bg-surface-subtle px-4 py-3 text-[14px] text-muted-foreground">
                  No classes assigned to {faculty} on this date.
                </p>
              )}
            </div>

            <form onSubmit={handleMarkUnavailable} className="border-t border-border pt-4">
              <p className="text-[14px] font-semibold text-heading">Mark me unavailable</p>
              <p className="mt-0.5 text-[13px] text-muted-foreground">
                Sends {faculty}&apos;s unavailability through impact analysis and Recommendations for coordinator approval.
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                <label htmlFor="mark-from" className="flex flex-col gap-1.5">
                  <span className="cr-label">From</span>
                  <select
                    id="mark-from"
                    value={fromHour}
                    onChange={(e) => handleFromChange(e.target.value)}
                    className="h-10 rounded-lg border border-border bg-card px-3 text-[14px] text-heading outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    {FROM_HOURS.map((h) => (
                      <option key={h} value={h}>
                        {hourLabel(h)}
                      </option>
                    ))}
                  </select>
                </label>

                <label htmlFor="mark-to" className="flex flex-col gap-1.5">
                  <span className="cr-label">To</span>
                  <select
                    id="mark-to"
                    value={toHour}
                    onChange={(e) => setToHour(Number(e.target.value))}
                    className="h-10 rounded-lg border border-border bg-card px-3 text-[14px] text-heading outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    {TO_HOURS.filter((h) => h > fromHour).map((h) => (
                      <option key={h} value={h}>
                        {hourLabel(h)}
                      </option>
                    ))}
                  </select>
                </label>

                <ActionButton type="submit" icon={UserX}>
                  Mark me unavailable
                </ActionButton>
              </div>

              {facultyFeedback ? (
                <div
                  className={cn(
                    "mt-3 flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-[13px]",
                    facultyFeedback.type === "error"
                      ? "border-[#FECDCA] bg-[#FEF3F2] text-[#B42318]"
                      : "border-[#ABEFC6] bg-[#ECFDF3] text-[#067647]"
                  )}
                >
                  {facultyFeedback.type === "error" ? (
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  )}
                  <span>{facultyFeedback.text}</span>
                </div>
              ) : null}
            </form>
          </div>
        </Panel>
      </div>

      {/* Filters */}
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

      {/* Timeline */}
      <Panel>
        <PanelHeader
          title={view === "original" ? `Original timeline · ${formatDateLabel(state.activeDate)}` : `Day timeline · ${formatDateLabel(state.activeDate)}`}
          subtitle={state.sample ? "Sample data · 10:00 AM – 1:00 PM" : activeDateChanged ? "10:00 AM – 1:00 PM · Hourly slots" : "Default timetable · 10:00 AM – 1:00 PM"}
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
        subtitle={`Original vs current assignment on ${formatDateLabel(state.activeDate)}.`}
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
