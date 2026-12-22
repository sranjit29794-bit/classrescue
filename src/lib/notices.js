// Student notice text. Pure.

import { formatRange } from "./format";

export function buildNotice(entry) {
  return `Notice for ${entry.class}: ${entry.subject} will be taken by ${entry.teacher} in ${entry.room}, ${formatRange(entry.start, entry.end)}. (Changed today.)`;
}