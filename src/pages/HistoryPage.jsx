import { History as HistoryIcon } from "lucide-react";
import ActionButton from "@/components/ActionButton";
import EmptyState from "@/components/EmptyState";
import HistoryEntry from "@/components/HistoryEntry";
import Panel from "@/components/Panel";
import { formatDateLabel } from "@/lib/format";
import { useStore } from "@/store/ClassRescueContext";

export default function HistoryPage() {
  const { state } = useStore();
  const records = [...state.disruptions].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="space-y-6">
      <div className="cr-enter flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="cr-page-title">History</h2>
          <p className="mt-1 max-w-2xl text-[14px] leading-5 text-muted-foreground">
            {formatDateLabel(state.activeDate)} · Every reported disruption, what it touched, and the exact before-to-after change. Newest first.
          </p>
        </div>
        <span className="rounded-full border border-border bg-card px-3 py-1 font-mono text-[12px] tabular-nums text-muted-foreground">
          {records.length} record{records.length === 1 ? "" : "s"}
        </span>
      </div>

      {records.length ? (
        <ul className="cr-stagger space-y-4">
          {records.map((record) => (
            <HistoryEntry key={record.id} record={record} />
          ))}
        </ul>
      ) : (
        <Panel>
          <EmptyState
            icon={HistoryIcon}
            title="No disruptions recorded"
            description="Once you apply or record a disruption, the full audit trail lands here."
            action={
              <ActionButton to="/disrupt" variant="secondary">
                Open Disruption Center
              </ActionButton>
            }
          />
        </Panel>
      )}
    </div>
  );
}
