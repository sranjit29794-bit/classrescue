// Clash and availability checks for a whole timetable.

import { roomByName } from "./data";
import { formatRange } from "./format";

export function overlaps(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && bStart < aEnd;
}

export function validateTimetable(timetable, blocks = []) {
  const violations = [];

  for (let i = 0; i < timetable.length; i += 1) {
    const a = timetable[i];
    for (let j = i + 1; j < timetable.length; j += 1) {
      const b = timetable[j];
      if (!overlaps(a.start, a.end, b.start, b.end)) continue;
      const slot = formatRange(Math.max(a.start, b.start), Math.min(a.end, b.end));

      if (a.teacher === b.teacher) {
        violations.push({
          entryId: a.id,
          otherId: b.id,
          type: "teacher",
          message: `${a.teacher} is double-booked at ${slot} (${a.class} ${a.subject} and ${b.class} ${b.subject}).`,
        });
      }
      if (a.class === b.class) {
        violations.push({
          entryId: a.id,
          otherId: b.id,
          type: "class",
          message: `${a.class} has two classes at ${slot} (${a.subject} and ${b.subject}).`,
        });
      }
      if (a.room === b.room) {
        violations.push({
          entryId: a.id,
          otherId: b.id,
          type: "room",
          message: `${a.room} is used twice at ${slot} (${a.class} and ${b.class}).`,
        });
      }
    }
  }

  timetable.forEach((entry) => {
    if (entry.unresolved) return;
    blocks.forEach((block) => {
      const uses = block.resourceType === "teacher" ? entry.teacher === block.resource : entry.room === block.resource;
      if (!uses) return;
      if (!overlaps(entry.start, entry.end, block.start, block.end)) return;
      violations.push({
        entryId: entry.id,
        type: "blocked",
        message: `${block.resource} is blocked at ${formatRange(Math.max(entry.start, block.start), Math.min(entry.end, block.end))}, but ${entry.class} ${entry.subject} is still scheduled there.`,
      });
    });
  });

  timetable.forEach((entry) => {
    const room = roomByName(entry.room);
    if (!room) return;
    const roomIsLab = room.type === "lab";
    if (entry.type === "lab" && !roomIsLab) {
      violations.push({ entryId: entry.id, type: "lab", message: `${entry.class} ${entry.subject} is a lab session but is placed in ${entry.room}.` });
    }
    if (entry.type !== "lab" && roomIsLab) {
      violations.push({ entryId: entry.id, type: "lab", message: `${entry.class} ${entry.subject} is a lecture but is placed in ${entry.room}.` });
    }
  });

  return violations;
}