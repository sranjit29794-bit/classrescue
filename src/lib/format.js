// Display helpers. Pure functions, no React.

export function h12(hour) {
  return hour > 12 ? hour - 12 : hour;
}

export function meridiem(hour) {
  return hour < 12 ? "AM" : "PM";
}

export function hourLabel(hour) {
  return `${h12(hour)} ${meridiem(hour)}`;
}

// 10-11 -> "10-11 AM", 11-12 -> "11 AM-12 PM", 12-13 -> "12-1 PM"
export function formatRange(start, end) {
  if (meridiem(start) === meridiem(end)) {
    return `${h12(start)}-${h12(end)} ${meridiem(start)}`;
  }
  return `${h12(start)} ${meridiem(start)}-${h12(end)} ${meridiem(end)}`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const FULL_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function todayDateKey() {
  return toDateKey(new Date());
}

export function previousWeekdays(count = 3, baseDateKey = todayDateKey()) {
  const base = parseDateKey(baseDateKey) || new Date();
  const cursor = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  const dates = [];
  while (dates.length < count) {
    cursor.setDate(cursor.getDate() - 1);
    const day = cursor.getDay();
    if (day !== 0 && day !== 6) {
      dates.push(toDateKey(cursor));
    }
  }
  return dates;
}

export function parseDateKey(dateKey) {
  const [y, m, d] = String(dateKey || "").split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

export function formatDateLabel(dateKey) {
  const d = parseDateKey(dateKey);
  if (!d || Number.isNaN(d.getTime())) return String(dateKey || "");
  return `${WEEKDAYS[d.getDay()]}, ${String(d.getDate()).padStart(2, "0")} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatMonthYear(year, monthIndex) {
  return `${FULL_MONTHS[monthIndex]} ${year}`;
}

export function formatTimestamp(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return "";
  let hours = d.getHours();
  const suffix = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  const minutes = String(d.getMinutes()).padStart(2, "0");
  return `${String(d.getDate()).padStart(2, "0")} ${MONTHS[d.getMonth()]}, ${hours}:${minutes} ${suffix}`;
}
