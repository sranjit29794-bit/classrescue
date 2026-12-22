import { History as HistoryIcon } from "lucide-react";
import ActionButton from "@/components/ActionButton";
import EmptyState from "@/components/EmptyState";
import HistoryEntry from "@/components/HistoryEntry";
import Panel from "@/components/Panel";
import { useStore } from "@/store/ClassRescueContext";
import { allHistory } from "@/store/selectors";

export default function HistoryPage() {
  const { state } = useStore();
  const records = allHistory(state);

  return (
    <div className="space-y-6">
      <div className="cr-enter flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="cr-page-title">History</h2>
          <p className="mt-1 max-w-2xl text-[14px] leading-5 text-muted-foreground">
            Every reported disruption across all dates, newest first, with its exact before-to-after change.
          </p>
        </div>
        <span className="rounded-full border border-border bg-card px-3 py-1 font-mono text-[12px] tabular-nums text-muted-foreground">
          {records.length} record{records.length === 1 ? "" : "s"}
        </span>
      </div>

      {records.length ? (
        <ul className="cr-stagger space-y-4">
          {records.map((record) => (
            <HistoryEntry key={`${record.date}-${record.id}`} record={record} />
          ))}
        </ul>
      ) : (
        <Panel>
          <EmptyState
            icon={HistoryIcon}
            title="No disruptions recorded"
            description="Once you apply or record a disruption, or load demo data, the full audit trail lands here."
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
