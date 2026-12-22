// Rule-based natural language parser for disruption reports.
// Pure functions only. Never guesses: anything unclear returns a clarification.

import { CLASSROOM_NAMES, DAY_END, DAY_START, LAB_NAMES, ROOM_NAMES, TEACHER_NAMES } from "./data";

export const EXAMPLE_SENTENCES = [
  "Patil sir is on leave after 11.",
  "Patil sir won't be available post 11 AM.",
  "Lab 2 PCs are down today.",
  "Room 302 is unavailable from 12 PM.",
  "Kulkarni sir is unavailable for the entire day.",
];

const HEDGE_RE = /\b(might|maybe|perhaps|possibly|probably|may|could|not sure|uncertain|unsure)\b/;
const NEGATED_RE =
  /(not absent|isn'?t absent|not on leave|isn'?t on leave|not unavailable|is available|will be available|is working|is fine|no disruption|no issue|no problem|nothing happened|all good)/;
const OTHER_DAY_RE = /\b(tomorrow|yesterday|tonight|next week|next month|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/;
const UNAVAILABLE_RE =
  /\b(leave|absent|unavailable|not available|won'?t be available|wont be available|not be available|isn'?t available|won'?t be coming|wont be coming|not coming|sick|ill|down|not working|broken|occupied|booked|out of order|out of service|no power|unusable)\b/;
const WHOLE_DAY_RE = /\b(entire day|whole day|full day|all day|whole of today|today)\b/;
const TIME_RE = /\b(1[0-3]|1)\b(?:\s*[:.]\s*00)?\s*(a\.?m\.?|p\.?m\.?)?/;

function normalize(input) {
  return String(input ?? "")
    .toLowerCase()
    .replace(/[\u2010-\u2015]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

function clarify(question, options) {
  return { clarification: question, options };
}

function findTime(text) {
  const match = TIME_RE.exec(text);
  if (!match) return null;
  let hour = Number(match[1]);
  if (hour === 1) hour = 13;
  return { hour };
}

function isValidInterval(interval) {
  return interval.start >= DAY_START && interval.end <= DAY_END && interval.start < interval.end;
}

function parseInterval(text) {
  const rangeMatch = /\b(?:from|between)\s+(.+?)\s+(?:to|till|until|and|through)\s+(.+)$/.exec(text);
  if (rangeMatch) {
    const a = findTime(rangeMatch[1]);
    const b = findTime(rangeMatch[2]);
    if (a && b) return { start: Math.min(a.hour, b.hour), end: Math.max(a.hour, b.hour) };
  }

  const dashMatch = /\b(1[0-3]|1)\s*(?:a\.?m\.?|p\.?m\.?)?\s*-\s*(1[0-3]|1)\s*(?:a\.?m\.?|p\.?m\.?)?/.exec(text);
  if (dashMatch) {
    let a = Number(dashMatch[1]);
    let b = Number(dashMatch[2]);
    if (a === 1) a = 13;
    if (b === 1) b = 13;
    return { start: Math.min(a, b), end: Math.max(a, b) };
  }

  const afterIndex = text.search(/\b(after|post|from|starting)\b/);
  if (afterIndex >= 0) {
    const t = findTime(text.slice(afterIndex));
    if (t) return { start: t.hour, end: DAY_END };
  }

  const beforeIndex = text.search(/\b(before|till|until|upto|by)\b/);
  if (beforeIndex >= 0) {
    const t = findTime(text.slice(beforeIndex));
    if (t) return { start: DAY_START, end: t.hour };
  }

  if (WHOLE_DAY_RE.test(text)) return { start: DAY_START, end: DAY_END };

  const bare = findTime(text);
  if (bare) return { start: bare.hour, end: bare.hour + 1 };

  return null;
}

function detectResources(text) {
  const found = [];
  const push = (type, name) => {
    if (!found.some((f) => f.name === name)) found.push({ type, name });
  };

  const roomRe = /\broom\s*(30[123])\b/g;
  let m;
  while ((m = roomRe.exec(text))) push("room", `Room ${m[1]}`);

  const labRe = /\blab\s*([12])\b/g;
  while ((m = labRe.exec(text))) push("lab", `Lab ${m[1]}`);

  const teacherRe = /\b(patil|kulkarni|joshi|deshmukh)\b/g;
  while ((m = teacherRe.exec(text))) push("teacher", m[1].charAt(0).toUpperCase() + m[1].slice(1));

  return found;
}

function stripResources(text) {
  return text
    .replace(/\broom\s*30[123]\b/g, " ")
    .replace(/\blab\s*[12]\b/g, " ")
    .replace(/\b(patil|kulkarni|joshi|deshmukh)\b/g, " ")
    .replace(/\b(sir|ma'?am|madam|prof|professor)\b/g, " ");
}

function intervalPhrase(interval) {
  const { start, end } = interval;
  if (start === DAY_START && end === DAY_END) return "for the entire day";
  if (end === DAY_END) return `after ${hourLabel(start)}`;
  if (start === DAY_START) return `before ${hourLabel(end)}`;
  return `from ${hourLabel(start)} to ${hourLabel(end)}`;
}

function hourLabel(hour) {
  if (hour === 13) return "1 PM";
  if (hour === 12) return "12 PM";
  return `${hour} AM`;
}

function timeOptions(name) {
  return [
    `${name} is unavailable after 11.`,
    `${name} is unavailable from 12 to 1.`,
    `${name} is unavailable before 12.`,
    `${name} is unavailable for the entire day.`,
  ];
}

function resourceOptions(interval) {
  const phrase = interval && isValidInterval(interval) ? intervalPhrase(interval) : "for the entire day";
  return [...TEACHER_NAMES.map((t) => `${t} is unavailable ${phrase}.`), ...ROOM_NAMES.map((r) => `${r} is unavailable ${phrase}.`)];
}

function reasonLabel(text) {
  if (/\b(sick|ill)\b/.test(text)) return "sick / unavailable";
  if (/\b(leave|absent|won'?t be coming|wont be coming|not coming)\b/.test(text)) return "on leave";
  if (/\b(down|broken|not working|out of order|out of service|no power|unusable)\b/.test(text)) return "not working";
  if (/\b(occupied|booked)\b/.test(text)) return "occupied";
  return "unavailable";
}

export function parseDisruption(input) {
  const raw = String(input ?? "").trim();
  const text = normalize(raw);

  if (!text) return clarify("What changed in the timetable?", EXAMPLE_SENTENCES);

  if (HEDGE_RE.test(text)) {
    const detected = detectResources(text);
    const interval = parseInterval(stripResources(text));
    if (detected.length === 1 && interval && isValidInterval(interval)) {
      const phrase = intervalPhrase(interval);
      return clarify("That sounds tentative. Should I treat it as a confirmed disruption?", [
        `${detected[0].name} is unavailable ${phrase}.`,
        `${detected[0].name} is on leave ${phrase}.`,
      ]);
    }
    return clarify("That sounds tentative. Can you state the disruption plainly?", EXAMPLE_SENTENCES);
  }

  if (NEGATED_RE.test(text)) {
    return clarify("That reads as a non-disruption. Which resource is actually unavailable?", EXAMPLE_SENTENCES);
  }

  const detected = detectResources(text);

  if (detected.length > 1) {
    const interval = parseInterval(stripResources(text));
    const phrase = interval && isValidInterval(interval) ? intervalPhrase(interval) : "for the entire day";
    return clarify(
      "More than one resource is named. Which single resource is affected?",
      detected.map((d) => `${d.name} is unavailable ${phrase}.`)
    );
  }

  if (detected.length === 0) {
    const interval = parseInterval(stripResources(text));
    if (/\blabs?\b/.test(text)) {
      const phrase = interval && isValidInterval(interval) ? intervalPhrase(interval) : "for the entire day";
      return clarify("Which lab is affected?", LAB_NAMES.map((name) => `${name} is unavailable ${phrase}.`));
    }
    if (/\brooms?\b/.test(text)) {
      const phrase = interval && isValidInterval(interval) ? intervalPhrase(interval) : "for the entire day";
      return clarify("Which room is affected?", CLASSROOM_NAMES.map((name) => `${name} is unavailable ${phrase}.`));
    }
    return clarify("I could not match a teacher or room in that. Which resource is affected?", resourceOptions(interval));
  }

  const resource = detected[0];

  if (OTHER_DAY_RE.test(text)) {
    return clarify("This planner only covers today. Which interval today?", timeOptions(resource.name));
  }

  const parsedInterval = parseInterval(stripResources(text));
  const hasUnavailableCue = UNAVAILABLE_RE.test(text);

  if (!parsedInterval && !hasUnavailableCue) {
    return clarify(`When is ${resource.name} unavailable today?`, timeOptions(resource.name));
  }

  const assumedWholeDay = !parsedInterval && hasUnavailableCue;
  const interval = parsedInterval || { start: DAY_START, end: DAY_END };

  if (!isValidInterval(interval)) {
    return clarify("Class hours run 10 AM to 1 PM. Which interval should I use?", timeOptions(resource.name));
  }

  if (!hasUnavailableCue) {
    return clarify(`What is happening to ${resource.name}?`, [
      `${resource.name} is unavailable ${intervalPhrase(interval)}.`,
      `${resource.name} is on leave ${intervalPhrase(interval)}.`,
    ]);
  }

  return {
    resourceType: resource.type,
    resource: resource.name,
    start: interval.start,
    end: interval.end,
    reason: reasonLabel(text),
    message: raw,
    assumedWholeDay,
    assumedNote: assumedWholeDay ? "No time was given, so the whole day (10 AM–1 PM) was assumed." : "",
  };
}