import { createSeedState } from "@/lib/data";
import { buildNotice } from "@/lib/notices";
import { validateTimetable } from "@/lib/validator";

export const STORAGE_KEY = "classrescue-v1";

export const initialState = createSeedState();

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

export function reducer(state, action) {
  switch (action.type) {
    case "hydrate": {
      const incoming = action.state || {};
      const base = createSeedState();
      return {
        ...base,
        ...incoming,
        original: Array.isArray(incoming.original) && incoming.original.length ? incoming.original : base.original,
        timetable: Array.isArray(incoming.timetable) && incoming.timetable.length ? incoming.timetable : base.timetable,
        blocks: Array.isArray(incoming.blocks) ? incoming.blocks : [],
        disruptions: Array.isArray(incoming.disruptions) ? incoming.disruptions : [],
        notices: Array.isArray(incoming.notices) ? incoming.notices : [],
        proposal: null,
        applyResult: null,
        applyError: "",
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

      return {
        ...state,
        timetable: proposal.proposedTimetable.map((e) => ({ ...e })),
        blocks: [...state.blocks, block],
        disruptions: [record, ...state.disruptions],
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
      return {
        ...state,
        blocks: [
          ...state.blocks,
          { resourceType: disruption.resourceType, resource: disruption.resource, start: disruption.start, end: disruption.end, id: makeId("block"), disruptionId },
        ],
        disruptions: [record, ...state.disruptions],
      };
    }

    case "clear-apply-result":
      return { ...state, applyResult: null };

    case "reset":
      return createSeedState();

    default:
      return state;
  }
}