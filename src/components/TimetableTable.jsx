import DiffValue from "@/components/DiffValue";
import StatusBadge from "@/components/StatusBadge";
import { formatRange } from "@/lib/format";

const HEADERS = ["Section", "Subject", "Slot", "Teacher", "Room", "Type", "Status"];

export default function TimetableTable({ entries, compare = false }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] border-collapse text-left">
        <thead>
          <tr className="cr-th border-b border-border">
            {HEADERS.map((header) => (
              <th key={header} className="px-4 py-3 font-semibold">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {entries.map((entry) => {
            const timeChanged = entry.start !== entry.originalStart;
            const teacherChanged = entry.teacher !== entry.originalTeacher;
            const roomChanged = entry.room !== entry.originalRoom;
            return (
              <tr key={entry.id} className="cr-row">
                <td className="px-4 py-3.5 font-mono text-[13px] text-foreground">{entry.class}</td>
                <td className="px-4 py-3.5 text-[14px] font-semibold text-heading">{entry.subject}</td>
                <td className="px-4 py-3.5 font-mono text-[13px] tabular-nums">
                  {compare ? (
                    <DiffValue
                      mono
                      changed={timeChanged}
                      before={formatRange(entry.originalStart, entry.originalStart + 1)}
                      after={formatRange(entry.start, entry.end)}
                    />
                  ) : (
                    <span className="text-foreground">{formatRange(entry.start, entry.end)}</span>
                  )}
                </td>
                <td className="px-4 py-3.5 text-[14px]">
                  {compare ? (
                    <DiffValue changed={teacherChanged} before={entry.originalTeacher} after={entry.teacher} />
                  ) : (
                    <span className="text-foreground">{entry.teacher}</span>
                  )}
                </td>
                <td className="px-4 py-3.5 text-[14px]">
                  {compare ? (
                    <DiffValue changed={roomChanged} before={entry.originalRoom} after={entry.room} />
                  ) : (
                    <span className="text-foreground">{entry.room}</span>
                  )}
                </td>
                <td className="px-4 py-3.5 text-[13px] capitalize text-muted-foreground">{entry.type}</td>
                <td className="px-4 py-3.5">
                  <StatusBadge status={entry.status || "original"} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
