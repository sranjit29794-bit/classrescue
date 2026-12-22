import DiffValue from "@/components/DiffValue";
import StatusBadge from "@/components/StatusBadge";
import { formatRange } from "@/lib/format";

const HEADERS = ["Section", "Subject", "Slot", "Teacher", "Room", "Type", "Status"];

export default function TimetableTable({ entries, compare = false }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] border-collapse text-left">
        <thead>
          <tr className="cr-th border-b border-[#E2E8F0]">
            {HEADERS.map((header) => (
              <th key={header} className="px-4 py-2.5 font-semibold">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E2E8F0]">
          {entries.map((entry) => {
            const timeChanged = entry.start !== entry.originalStart;
            const teacherChanged = entry.teacher !== entry.originalTeacher;
            const roomChanged = entry.room !== entry.originalRoom;
            return (
              <tr key={entry.id} className="cr-row">
                <td className="px-4 py-3 font-mono text-[11.5px] text-[#334155]">{entry.class}</td>
                <td className="px-4 py-3 text-[12.5px] font-medium text-[#0F172A]">{entry.subject}</td>
                <td className="px-4 py-3 font-mono text-[11.5px]">
                  {compare ? (
                    <DiffValue
                      mono
                      changed={timeChanged}
                      before={formatRange(entry.originalStart, entry.originalStart + 1)}
                      after={formatRange(entry.start, entry.end)}
                    />
                  ) : (
                    <span className="text-[#475569]">{formatRange(entry.start, entry.end)}</span>
                  )}
                </td>
                <td className="px-4 py-3 font-mono text-[11.5px]">
                  {compare ? (
                    <DiffValue mono changed={teacherChanged} before={entry.originalTeacher} after={entry.teacher} />
                  ) : (
                    <span className="text-[#475569]">{entry.teacher}</span>
                  )}
                </td>
                <td className="px-4 py-3 font-mono text-[11.5px]">
                  {compare ? (
                    <DiffValue mono changed={roomChanged} before={entry.originalRoom} after={entry.room} />
                  ) : (
                    <span className="text-[#475569]">{entry.room}</span>
                  )}
                </td>
                <td className="px-4 py-3 text-[11.5px] capitalize text-[#64748B]">{entry.type}</td>
                <td className="px-4 py-3">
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