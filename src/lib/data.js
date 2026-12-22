// Seed data for ClassRescue. Times are 24-hour integers; intervals are half-open [start, end).

export const DAY_START = 10;
export const DAY_END = 13;
export const SLOTS = [10, 11, 12];

export const TEACHERS = [
  { name: "Patil", free: [] },
  { name: "Kulkarni", free: [[12, 13]] },
  { name: "Joshi", free: [[10, 12]] },
  { name: "Deshmukh", free: [[11, 13]] },
];

export const ROOMS = [
  { name: "Room 301", type: "classroom", free: [] },
  { name: "Room 302", type: "classroom", free: [] },
  { name: "Room 303", type: "classroom", free: [[10, 13]] },
  { name: "Lab 1", type: "lab", free: [[12, 13]] },
  { name: "Lab 2", type: "lab", free: [] },
];

export const TEACHER_NAMES = TEACHERS.map((t) => t.name);
export const ROOM_NAMES = ROOMS.map((r) => r.name);
export const CLASSROOM_NAMES = ROOMS.filter((r) => r.type === "classroom").map((r) => r.name);
export const LAB_NAMES = ROOMS.filter((r) => r.type === "lab").map((r) => r.name);

export const SEED_TIMETABLE = [
  { id: "E1", class: "SY-A", subject: "DSA", teacher: "Patil", room: "Room 301", type: "lecture", start: 10, end: 11 },
  { id: "E2", class: "SY-A", subject: "DBMS Lab", teacher: "Kulkarni", room: "Lab 2", type: "lab", start: 11, end: 12 },
  { id: "E3", class: "SY-B", subject: "DSA", teacher: "Patil", room: "Room 302", type: "lecture", start: 11, end: 12 },
  { id: "E4", class: "SY-B", subject: "Maths", teacher: "Joshi", room: "Room 302", type: "lecture", start: 12, end: 13 },
];

export function teacherByName(name) {
  return TEACHERS.find((t) => t.name === name) || null;
}

export function roomByName(name) {
  return ROOMS.find((r) => r.name === name) || null;
}

export function makeEntry(entry) {
  return {
    ...entry,
    originalStart: entry.start,
    originalTeacher: entry.teacher,
    originalRoom: entry.room,
    status: "original",
    unresolved: false,
    unresolvedReason: "",
  };
}

export function createSeedState() {
  return {
    original: SEED_TIMETABLE.map((e) => ({ ...e })),
    timetable: SEED_TIMETABLE.map(makeEntry),
    blocks: [],
    disruptions: [],
    notices: [],
    proposal: null,
    applyResult: null,
    applyError: "",
  };
}