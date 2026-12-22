import { freeLabel } from "@/lib/scheduler";
import { roomByName, teacherByName } from "@/lib/data";

export function timetableStatus(state) {
  if (state.timetable.some((e) => e.status === "unresolved")) {
    return { key: "attention", label: "Needs Attention" };
  }
  if (state.timetable.some((e) => e.status === "modified" || e.status === "resolved")) {
    return { key: "recovered", label: "Recovered" };
  }
  return { key: "clear", label: "All Clear" };
}

export function dashboardStats(state) {
  const affected = state.disruptions.reduce((sum, d) => sum + d.affected.length, 0);
  const resolved = state.disruptions.filter((d) => d.status === "Resolved").length;
  return {
    total: state.timetable.length,
    detected: state.disruptions.length,
    affected,
    resolved,
    unresolved: state.timetable.filter((e) => e.status === "unresolved").length,
    blocks: state.blocks.length,
  };
}

export function recentActivity(state, limit = 5) {
  return [...state.disruptions].sort((a, b) => b.timestamp - a.timestamp).slice(0, limit);
}

export function allHistory(state) {
  const days = {
    ...(state.days || {}),
    [state.activeDate]: {
      disruptions: state.disruptions,
      sample: Boolean(state.sample),
    },
  };
  const records = [];
  Object.entries(days).forEach(([dateKey, day]) => {
    if (!day || !Array.isArray(day.disruptions)) return;
    day.disruptions.forEach((record) => {
      records.push({
        ...record,
        date: dateKey,
        sample: Boolean(day.sample),
      });
    });
  });
  return records.sort((a, b) => b.date.localeCompare(a.date) || b.timestamp - a.timestamp);
}

export function buildGroups(timetable, original, groupBy = "class") {
  const keyOf = (entry) => (groupBy === "room" ? entry.room : groupBy === "teacher" ? entry.teacher : entry.class);
  const keys = [];
  [...timetable, ...original].forEach((entry) => {
    const key = keyOf(entry);
    if (!keys.includes(key)) keys.push(key);
  });
  keys.sort((a, b) => a.localeCompare(b));

  return keys.map((key) => {
    let sub = "Section";
    if (groupBy === "room") {
      const room = roomByName(key);
      sub = room ? `${room.type === "lab" ? "Lab" : "Classroom"} · free ${freeLabel(room)}` : "Room";
    } else if (groupBy === "teacher") {
      const teacher = teacherByName(key);
      sub = teacher ? `free ${freeLabel(teacher)}` : "Teacher";
    }
    return {
      key,
      label: key,
      sub,
      entries: timetable.filter((e) => keyOf(e) === key),
      original: original.filter((e) => keyOf(e) === key),
    };
  });
}

export function classHistory(state, className) {
  const records = [];
  state.disruptions.forEach((record) => {
    record.affected.forEach((change) => {
      if (change.class !== className) return;
      records.push({
        id: `${record.id}-${change.entryId}`,
        entryId: change.entryId,
        timestamp: record.timestamp,
        message: record.message,
        resource: record.resource,
        status: change.status,
        before: change.before,
        after: change.after,
        note: change.note,
      });
    });
  });
  return records.sort((a, b) => b.timestamp - a.timestamp);
}