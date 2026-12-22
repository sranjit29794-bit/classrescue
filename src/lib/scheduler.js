// Impact analysis and replacement search. Pure, deterministic, no React.

import { DAY_END, DAY_START, ROOMS, TEACHERS, roomByName, teacherByName } from "./data";
import { formatRange } from "./format";
import { overlaps } from "./validator";

export { overlaps };

function isFree(resource, start, end) {
  if (!resource) return false;
  return resource.free.some(([s, e]) => s <= start && end <= e);
}

function busy(list, entryId, match, start, end) {
  return list.some((e) => e.id !== entryId && match(e) && overlaps(e.start, e.end, start, end));
}

function isBlocked(blocks, resource, start, end) {
  return blocks.some((b) => b.resource === resource && overlaps(start, end, b.start, b.end));
}

export function findAffected(timetable, disruption) {
  return timetable.filter((entry) => {
    const uses = disruption.resourceType === "teacher" ? entry.teacher === disruption.resource : entry.room === disruption.resource;
    return uses && overlaps(entry.start, entry.end, disruption.start, disruption.end);
  });
}

export function teacherLoads(timetable) {
  const loads = {};
  TEACHERS.forEach((t) => {
    loads[t.name] = 0;
  });
  timetable.forEach((e) => {
    if (loads[e.teacher] !== undefined) loads[e.teacher] += 1;
  });
  return loads;
}

export function freeLabel(resource) {
  if (!resource || !resource.free.length) return "no free periods";
  return resource.free.map(([s, e]) => formatRange(s, e)).join(" and ");
}

function joinList(items) {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

function snapshot(entry) {
  return { teacher: entry.teacher, room: entry.room, start: entry.start, end: entry.end };
}

export function buildCandidates(entry, working, blocks, minStart) {
  const candidates = [];
  const blockers = [];
  const loads = teacherLoads(working);
  const minLoad = Math.min(...TEACHERS.map((t) => loads[t.name]));
  const from = Math.max(DAY_START, minStart);

  for (let start = from; start < DAY_END; start += 1) {
    const end = start + 1;

    if (busy(working, entry.id, (e) => e.class === entry.class, start, end)) {
      blockers.push({ kind: "class", label: entry.class });
      continue;
    }

    TEACHERS.forEach((teacher) => {
      if (isBlocked(blocks, teacher.name, start, end)) {
        blockers.push({ kind: "teacherBlocked", resource: teacher.name });
        return;
      }
      if (busy(working, entry.id, (e) => e.teacher === teacher.name, start, end)) {
        blockers.push({ kind: "teacherClash", resource: teacher.name });
        return;
      }
      const keepsSlot = teacher.name === entry.teacher && start === entry.start;
      if (!keepsSlot && !isFree(teacher, start, end)) {
        blockers.push({ kind: "teacherUnavailable", resource: teacher.name });
        return;
      }

      ROOMS.forEach((room) => {
        const labOk = entry.type === "lab" ? room.type === "lab" : room.type === "classroom";
        if (!labOk) {
          blockers.push({ kind: "labRequirement", resource: room.name });
          return;
        }
        if (isBlocked(blocks, room.name, start, end)) {
          blockers.push({ kind: "roomBlocked", resource: room.name });
          return;
        }
        if (busy(working, entry.id, (e) => e.room === room.name, start, end)) {
          blockers.push({ kind: "roomClash", resource: room.name });
          return;
        }
        const keepsRoom = room.name === entry.room && start === entry.start;
        if (!keepsRoom && !isFree(room, start, end)) {
          blockers.push({ kind: "roomUnavailable", resource: room.name });
          return;
        }
        candidates.push({ start, end, teacher: teacher.name, room: room.name, load: loads[teacher.name], minLoad });
      });
    });
  }

  return { candidates, blockers };
}

function comparator(entry) {
  return (a, b) => {
    const ka = [a.start === entry.originalStart ? 0 : 1, a.teacher === entry.teacher ? 0 : 1, a.room === entry.room ? 0 : 1, a.load, a.start];
    const kb = [b.start === entry.originalStart ? 0 : 1, b.teacher === entry.teacher ? 0 : 1, b.room === entry.room ? 0 : 1, b.load, b.start];
    for (let i = 0; i < ka.length; i += 1) {
      if (ka[i] !== kb[i]) return ka[i] - kb[i];
    }
    const na = `${a.teacher} ${a.room}`.toLowerCase();
    const nb = `${b.teacher} ${b.room}`.toLowerCase();
    if (na < nb) return -1;
    if (na > nb) return 1;
    return 0;
  };
}

function buildChecks(entry, best, working, blocks) {
  const end = best.start + 1;
  const keepsSlot = best.start === entry.start;
  const teacher = teacherByName(best.teacher);
  const room = roomByName(best.room);

  const teacherClash = busy(working, entry.id, (e) => e.teacher === best.teacher, best.start, end);
  const classClash = busy(working, entry.id, (e) => e.class === entry.class, best.start, end);
  const roomClash = busy(working, entry.id, (e) => e.room === best.room, best.start, end);
  const teacherAvailable = !isBlocked(blocks, best.teacher, best.start, end) && ((best.teacher === entry.teacher && keepsSlot) || isFree(teacher, best.start, end));
  const roomAvailable = !isBlocked(blocks, best.room, best.start, end) && ((best.room === entry.room && keepsSlot) || isFree(room, best.start, end));
  const labRequirement = entry.type === "lab" ? room.type === "lab" : room.type === "classroom";

  return [
    { label: "Teacher clash", pass: !teacherClash },
    { label: "Class clash", pass: !classClash },
    { label: "Room clash", pass: !roomClash },
    { label: "Availability", pass: teacherAvailable && roomAvailable },
    { label: "Lab requirement", pass: labRequirement },
  ];
}

function buildReasons(entry, best) {
  const reasons = [];
  const teacher = teacherByName(best.teacher);
  const room = roomByName(best.room);
  const slot = formatRange(best.start, best.end);
  const keepsSlot = best.start === entry.start;

  if (best.teacher === entry.teacher) {
    reasons.push(`${best.teacher} already takes this class and has no other class at ${slot}`);
  } else {
    const loadNote = best.load === best.minLoad ? ", and has the lightest load" : "";
    reasons.push(`${best.teacher} is free ${freeLabel(teacher)}, has no other class at ${slot}${loadNote}`);
  }

  if (best.room === entry.room && keepsSlot) {
    reasons.push(`${best.room} is the current room and is free at ${slot}`);
  } else {
    reasons.push(`${best.room} is ${room.type === "lab" ? "a lab" : "a classroom"} with no other class at ${slot}`);
  }

  reasons.push(keepsSlot ? `Keeps the original ${slot} slot` : `Moves the class to ${slot}, the earliest slot that satisfies every constraint`);
  return reasons;
}

export function explainBlockers(entry, blockers) {
  const names = (kind) => [...new Set(blockers.filter((b) => b.kind === kind).map((b) => b.resource).filter(Boolean))];
  const blockedRooms = names("roomBlocked");
  const blockedTeachers = names("teacherBlocked");
  const busyRooms = names("roomClash");
  const idleRooms = names("roomUnavailable");
  const busyTeachers = names("teacherClash");
  const offTeachers = names("teacherUnavailable");
  const classBusy = blockers.some((b) => b.kind === "class");

  const parts = [];
  if (entry.type === "lab" && blockedRooms.length) {
    parts.push(`${joinList(blockedRooms)} ${blockedRooms.length > 1 ? "are" : "is"} blocked, and a lab session must use a lab`);
  } else if (blockedRooms.length) {
    parts.push(`${joinList(blockedRooms)} ${blockedRooms.length > 1 ? "are" : "is"} blocked for every open slot`);
  }
  if (blockedTeachers.length) {
    parts.push(`${joinList(blockedTeachers)} ${blockedTeachers.length > 1 ? "are" : "is"} unavailable`);
  }

  if (!parts.length) {
    if (classBusy) parts.push(`${entry.class} already has another class in every remaining slot`);
    else if (busyTeachers.length) parts.push(`every teacher who is free is already teaching (${joinList(busyTeachers)})`);
    else if (offTeachers.length) parts.push(`no teacher's free period covers the remaining slots (${joinList(offTeachers)} are outside their free periods)`);
    else if (busyRooms.length) parts.push(`${joinList(busyRooms)} already host another class at those times`);
    else if (idleRooms.length) parts.push(`${joinList(idleRooms)} have no free period covering those times`);
  }

  if (!parts.length) parts.push("no slot satisfies every constraint");
  return `${parts.join("; ")}.`;
}

export function analyzeImpact({ timetable, blocks, disruption }) {
  const affected = findAffected(timetable, disruption).sort((a, b) => a.start - b.start || a.class.localeCompare(b.class));
  const block = {
    resourceType: disruption.resourceType,
    resource: disruption.resource,
    start: disruption.start,
    end: disruption.end,
  };
  const allBlocks = [...blocks, block];
  const working = timetable.map((e) => ({ ...e }));
  const changes = [];

  affected.forEach((affectedEntry) => {
    const index = working.findIndex((e) => e.id === affectedEntry.id);
    const current = working[index];
    const { candidates, blockers } = buildCandidates(current, working, allBlocks, disruption.start);
    const reRepaired = current.status !== "original";

    if (!candidates.length) {
      const reason = explainBlockers(current, blockers);
      working[index] = { ...current, unresolved: true, unresolvedReason: reason, status: "unresolved" };
      changes.push({
        entryId: current.id,
        class: current.class,
        subject: current.subject,
        status: "unresolved",
        before: snapshot(current),
        after: null,
        reasons: [reason],
        checks: [],
        reRepaired,
      });
      return;
    }

    candidates.sort(comparator(current));
    const best = candidates[0];
    const next = {
      ...current,
      start: best.start,
      end: best.end,
      teacher: best.teacher,
      room: best.room,
      unresolved: false,
      unresolvedReason: "",
      status: current.status === "unresolved" ? "resolved" : "modified",
    };
    working[index] = next;

    changes.push({
      entryId: next.id,
      class: next.class,
      subject: next.subject,
      status: "resolved",
      before: snapshot(current),
      after: snapshot(next),
      reasons: buildReasons(current, best),
      checks: buildChecks(current, best, working, allBlocks),
      reRepaired,
    });
  });

  return { affected, changes, block, proposedTimetable: working };
}