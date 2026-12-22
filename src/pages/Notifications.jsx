import { useState } from "react";
import { AlertTriangle, BellOff } from "lucide-react";
import ActionButton from "@/components/ActionButton";
import EmptyState from "@/components/EmptyState";
import NoticeCard from "@/components/NoticeCard";
import Panel from "@/components/Panel";
import { formatDateLabel } from "@/lib/format";
import { useStore } from "@/store/ClassRescueContext";

export default function Notifications() {
  const { state } = useStore();
  const [copiedId, setCopiedId] = useState(null);
  const [manualId, setManualId] = useState(null);

  const notices = [...state.notices].sort((a, b) => b.createdAt - a.createdAt);
  const unresolved = state.timetable.filter((entry) => entry.status === "unresolved");

  async function copyNotice(notice) {
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error("clipboard unavailable");
      await navigator.clipboard.writeText(notice.text);
      setManualId(null);
      setCopiedId(notice.id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === notice.id ? null : current));
      }, 2000);
    } catch (error) {
      setCopiedId(null);
      setManualId(notice.id);
    }
  }

  return (
    <div className="space-y-6">
      <div className="cr-enter">
        <h2 className="cr-page-title">Notifications</h2>
        <p className="mt-1 max-w-2xl text-[14px] leading-5 text-muted-foreground">
          {formatDateLabel(state.activeDate)} · Student notices are generated the moment you apply a repair. Older notices for the same section are
          marked superseded.
        </p>
      </div>

      {unresolved.length ? (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[#FECDCA] bg-[#FEF3F2] px-4 py-3">
          <AlertTriangle className="h-4 w-4 shrink-0 text-[#B42318]" />
          <p className="flex-1 text-[14px] leading-5 text-heading">
            {unresolved.map((entry) => `${entry.class} ${entry.subject}`).join(", ")} {unresolved.length === 1 ? "is" : "are"} unresolved, so no
            rescheduled notice was written for {unresolved.length === 1 ? "it" : "them"}.
          </p>
          <ActionButton to="/timetable" size="sm" variant="secondary">
            Review timetable
          </ActionButton>
        </div>
      ) : null}

      {notices.length ? (
        <ul className="cr-stagger space-y-4">
          {notices.map((notice) => (
            <NoticeCard
              key={notice.id}
              notice={notice}
              copied={copiedId === notice.id}
              manual={manualId === notice.id}
              onCopy={copyNotice}
            />
          ))}
        </ul>
      ) : (
        <Panel>
          <EmptyState
            icon={BellOff}
            title="No notices yet"
            description="Apply a repair in Recommendations and the notice for each rescheduled class appears here, ready to copy."
            action={
              <ActionButton to="/disrupt" variant="secondary">
                Report a disruption
              </ActionButton>
            }
          />
        </Panel>
      )}
    </div>
  );
}
