import { createSeedState } from "@/lib/data";
import { parseDateKey, previousWeekdays, todayDateKey } from "@/lib/format";
import { buildNotice } from "@/lib/notices";
import { parseDisruption } from "@/lib/parser";
import { analyzeImpact } from "@/lib/scheduler";
import { validateTimetable } from "@/lib/validator";

export const STORAGE_KEY = "classrescue-v1";

const DEMO_SCENARIOS = [
  "Patil sir is on leave after 11.",
  "Room 302 is unavailable from 12 PM.",
  "Kulkarni sir is unavailable for the entire day.",
];

function createDayData() {
  const base = createSeedState();
  return {
    original: base.original,
    timetable: base.timetable,
    blocks: base.blocks,
    disruptions: base.disruptions,
    notices: base.notices,
    sample: false,
  };
}

function normalizeDay(incoming) {
  const base = createDayData();
  const src = incoming || {};
  return {
    original: Array.isArray(src.original) && src.original.length ? src.original : base.original,
    timetable: Array.isArray(src.timetable) && src.timetable.length ? src.timetable : base.timetable,
    blocks: Array.isArray(src.blocks) ? src.blocks : [],
    disruptions: Array.isArray(src.disruptions) ? src.disruptions : [],
    notices: Array.isArray(src.notices) ? src.notices : [],
    sample: Boolean(src.sample),
  };
}

function snapshotDay(state) {
  return {
    original: state.original.map((e) => ({ ...e })),
    timetable: state.timetable.map((e) => ({ ...e })),
    blocks: state.blocks.map((b) => ({ ...b })),
    disruptions: state.disruptions.map((d) => ({ ...d })),
    notices: state.notices.map((n) => ({ ...n })),
    sample: Boolean(state.sample),
  };
}

export function isDayChanged(day) {
  if (!day) return false;
  return (
    (Array.isArray(day.disruptions) && day.disruptions.length > 0) ||
    (Array.isArray(day.blocks) && day.blocks.length > 0) ||
    (Array.isArray(day.notices) && day.notices.length > 0) ||
    (Array.isArray(day.timetable) && day.timetable.some((e) => e.status !== "original"))
  );
}

export function createAppInitialState(dateKey = todayDateKey()) {
  const day = createDayData();
  return {
    activeDate: dateKey,
    days: { [dateKey]: day },
    ...day,
    proposal: null,
    applyResult: null,
    applyError: "",
  };
}

export const initialState = createAppInitialState();

export function makeId(prefix) {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function statusOf(changes) {
  if (!changes.length) return "No Impact";
  const resolved = changes.filter((c) => c.status === "resolved").length;
  if (resolved === changes.length) return "Resolved";
  if (resolved === 0) return "Unresolved";
  return "Partially Resolved";
}

function historyRecord(proposal, status, at) {
  const { disruption, changes } = proposal;
  return {
    id: proposal.disruptionId,
    message: disruption.message,
    resourceType: disruption.resourceType,
    resource: disruption.resource,
    start: disruption.start,
    end: disruption.end,
    reason: disruption.reason,
    status,
    timestamp: at,
    affected: changes.map((c) => ({
      entryId: c.entryId,
      class: c.class,
      subject: c.subject,
      status: c.status,
      before: c.before,
      after: c.after,
      note: c.status === "unresolved" ? c.reasons[0] : "",
    })),
  };
}

function buildSampleDay(dateKey, sentence) {
  let dayState = createAppInitialState(dateKey);
  const parsed = parseDisruption(sentence);
  const d = parseDateKey(dateKey) || new Date();
  const at = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 9, 30).getTime();

  if (parsed && !parsed.clarification) {
    const impact = analyzeImpact({ timetable: dayState.timetable, blocks: dayState.blocks, disruption: parsed });
    if (impact.changes.length > 0) {
      const proposalId = `sample-prop-${dateKey}`;
      dayState = reducer(dayState, {
        type: "set-proposal",
        proposal: {
          id: proposalId,
          disruptionId: `sample-dis-${dateKey}`,
          disruption: parsed,
          block: impact.block,
          changes: impact.changes,
          proposedTimetable: impact.proposedTimetable,
          createdAt: at,
        },
      });
      dayState = reducer(dayState, { type: "apply", proposalId, at });
    } else {
      dayState = reducer(dayState, { type: "record-no-impact", disruption: parsed, at });
    }
  }

  return {
    ...snapshotDay(dayState),
    sample: true,
  };
}

export function reducer(state, action) {
  switch (action.type) {
    case "hydrate": {
      const incoming = action.state || {};
      const today = action.today || todayDateKey();

      if (incoming.days && typeof incoming.days === "object" && !Array.isArray(incoming.days)) {
        const activeDate = typeof incoming.activeDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(incoming.activeDate) ? incoming.activeDate : today;
        const days = {};
        Object.entries(incoming.days).forEach(([key, value]) => {
          if (/^\d{4}-\d{2}-\d{2}$/.test(key)) {
            days[key] = normalizeDay(value);
          }
        });
        const activeDay = days[activeDate] || normalizeDay(incoming);
        days[activeDate] = activeDay;
        return {
          activeDate,
          days,
          ...activeDay,
          proposal: null,
          applyResult: null,
          applyError: "",
        };
      }

      const migratedDay = normalizeDay(incoming);
      return {
        activeDate: today,
        days: { [today]: migratedDay },
        ...migratedDay,
        proposal: null,
        applyResult: null,
        applyError: "",
      };
    }

    case "set-date": {
      const nextDate = action.date;
      if (!nextDate || nextDate === state.activeDate) return state;
      const days = {
        ...state.days,
        [state.activeDate]: snapshotDay(state),
      };
      const loaded = normalizeDay(days[nextDate]);
      days[nextDate] = loaded;
      return {
        ...state,
        activeDate: nextDate,
        days,
        ...loaded,
        proposal: null,
        applyResult: null,
        applyError: "",
      };
    }

    case "load-demo-data": {
      const today = action.today || todayDateKey();
      const weekdays = previousWeekdays(3, today); // [mostRecent, middle, oldest]
      const days = {
        ...state.days,
        [state.activeDate]: snapshotDay(state),
      };

      weekdays.forEach((dateKey, index) => {
        days[dateKey] = buildSampleDay(dateKey, DEMO_SCENARIOS[index]);
      });

      const activeDay = days[state.activeDate] || createDayData();
      return {
        ...state,
        days,
        ...activeDay,
      };
    }

    case "set-proposal":
      return { ...state, proposal: action.proposal, applyResult: null, applyError: "" };

    case "discard-proposal":
      return { ...state, proposal: null, applyError: "" };

    case "apply": {
      const proposal = state.proposal;
      if (!proposal || proposal.id !== action.proposalId) return state;

      const block = { ...proposal.block, id: makeId("block"), disruptionId: proposal.disruptionId };
      const violations = validateTimetable(proposal.proposedTimetable, [...state.blocks, block]);
      const changedIds = new Set(proposal.changes.filter((c) => c.status === "resolved").map((c) => c.entryId));
      const blocking = violations.filter((v) => changedIds.has(v.entryId));
      if (blocking.length) return { ...state, applyError: blocking[0].message };

      let notices = state.notices.map((n) => ({ ...n }));
      let created = 0;
      proposal.changes.forEach((change) => {
        if (change.status !== "resolved") return;
        const entry = proposal.proposedTimetable.find((e) => e.id === change.entryId);
        if (!entry) return;
        notices = notices.map((n) => (n.class === entry.class ? { ...n, superseded: true } : n));
        notices.push({
          id: makeId("notice"),
          disruptionId: proposal.disruptionId,
          class: entry.class,
          subject: entry.subject,
          teacher: entry.teacher,
          room: entry.room,
          start: entry.start,
          end: entry.end,
          text: buildNotice(entry),
          createdAt: action.at,
          superseded: false,
        });
        created += 1;
      });

      const record = historyRecord(proposal, statusOf(proposal.changes), action.at);
      const nextTimetable = proposal.proposedTimetable.map((e) => ({ ...e }));
      const nextBlocks = [...state.blocks, block];
      const nextDisruptions = [record, ...state.disruptions];
      const nextDay = {
        original: state.original,
        timetable: nextTimetable,
        blocks: nextBlocks,
        disruptions: nextDisruptions,
        notices,
        sample: Boolean(state.sample),
      };

      return {
        ...state,
        days: { ...state.days, [state.activeDate]: nextDay },
        timetable: nextTimetable,
        blocks: nextBlocks,
        disruptions: nextDisruptions,
        notices,
        proposal: null,
        applyError: "",
        applyResult: {
          disruptionId: record.id,
          status: record.status,
          noticesCreated: created,
          changes: proposal.changes.length,
        },
      };
    }

    case "record-no-impact": {
      const disruption = action.disruption;
      const disruptionId = makeId("disruption");
      const record = {
        id: disruptionId,
        message: disruption.message,
        resourceType: disruption.resourceType,
        resource: disruption.resource,
        start: disruption.start,
        end: disruption.end,
        reason: disruption.reason,
        status: "No Impact",
        timestamp: action.at,
        affected: [],
      };
      const nextBlocks = [
        ...state.blocks,
        { resourceType: disruption.resourceType, resource: disruption.resource, start: disruption.start, end: disruption.end, id: makeId("block"), disruptionId },
      ];
      const nextDisruptions = [record, ...state.disruptions];
      const nextDay = {
        original: state.original,
        timetable: state.timetable,
        blocks: nextBlocks,
        disruptions: nextDisruptions,
        notices: state.notices,
        sample: Boolean(state.sample),
      };
      return {
        ...state,
        days: { ...state.days, [state.activeDate]: nextDay },
        blocks: nextBlocks,
        disruptions: nextDisruptions,
      };
    }

    case "clear-apply-result":
      return { ...state, applyResult: null };

    case "reset":
      return createAppInitialState(todayDateKey());

    default:
      return state;
  }
}
