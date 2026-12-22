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