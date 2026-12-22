import { useEffect, useState } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, Inbox, Sparkles, Trash2 } from "lucide-react";
import ActionButton from "@/components/ActionButton";
import EmptyState from "@/components/EmptyState";
import Panel from "@/components/Panel";
import ProposalCard from "@/components/ProposalCard";
import { formatDateLabel, formatRange } from "@/lib/format";
import { useStore } from "@/store/ClassRescueContext";

const RESULT_STYLE = {
  Resolved: { icon: CheckCircle2, tone: "text-[#067647]", ring: "border-[#ABEFC6] bg-[#ECFDF3]" },
  "Partially Resolved": { icon: AlertTriangle, tone: "text-[#B54708]", ring: "border-[#FEDF89] bg-[#FFFAEB]" },
  Unresolved: { icon: AlertTriangle, tone: "text-[#B42318]", ring: "border-[#FECDCA] bg-[#FEF3F2]" },
};

export default function Recommendations() {
  const { state, dispatch } = useStore();
  const [applying, setApplying] = useState(false);
  const proposal = state.proposal;

  useEffect(() => {
    setApplying(false);
  }, [proposal && proposal.id, state.applyError]);

  if (state.applyResult) {
    const style = RESULT_STYLE[state.applyResult.status] || RESULT_STYLE.Resolved;
    const Icon = style.icon;
    return (
      <div className="space-y-6">
        <div className={`cr-enter flex flex-col gap-4 rounded-lg border p-6 shadow-card sm:flex-row sm:items-start ${style.ring}`}>
          <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border bg-card ${style.tone}`}>
            <Icon className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="cr-label">Disruption outcome</p>
            <h2 className="mt-1.5 text-[20px] font-semibold tracking-tight text-heading">{state.applyResult.status}</h2>
            <p className="mt-1.5 text-[14px] leading-5 text-foreground">
              {state.applyResult.changes} class{state.applyResult.changes === 1 ? "" : "es"} were affected and{" "}
              {state.applyResult.noticesCreated} student notice{state.applyResult.noticesCreated === 1 ? "" : "s"} were generated. The timetable and every
              active block are saved.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <ActionButton to="/timetable" icon={ArrowRight} onClick={() => dispatch({ type: "clear-apply-result" })}>
                View timetable
              </ActionButton>
              <ActionButton to="/notifications" variant="secondary" onClick={() => dispatch({ type: "clear-apply-result" })}>
                Open notices
              </ActionButton>
              <ActionButton to="/disrupt" variant="ghost" onClick={() => dispatch({ type: "clear-apply-result" })}>
                Report another disruption
              </ActionButton>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!proposal) {
    return (
      <div className="space-y-6">
        <div className="cr-enter">
          <h2 className="cr-page-title">Recommendations</h2>
          <p className="mt-1 max-w-2xl text-[14px] leading-5 text-muted-foreground">
            {formatDateLabel(state.activeDate)} · Proposed repairs appear here before anything is applied. Each card proves the replacement against
            every constraint.
          </p>
        </div>
        <Panel>
          <EmptyState
            icon={Inbox}
            title="No proposal waiting"
            description="Analyse a disruption first. ClassRescue will show one before-to-after card per affected class with its reasons and clash checklist."
            action={
              <ActionButton to="/disrupt" icon={Sparkles}>
                Open Disruption Center
              </ActionButton>
            }
          />
        </Panel>
      </div>
    );
  }

  const resolvedCount = proposal.changes.filter((c) => c.status === "resolved").length;
  const unresolvedCount = proposal.changes.length - resolvedCount;
  const allUnresolved = resolvedCount === 0;
  const proposedStatus = (entryId) => {
    const entry = proposal.proposedTimetable.find((e) => e.id === entryId);
    return entry ? entry.status : "modified";
  };

  function handleApply() {
    if (applying) return;
    setApplying(true);
    dispatch({ type: "apply", proposalId: proposal.id, at: Date.now() });
  }

  return (
    <div className="space-y-6">
      <div className="cr-enter flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="cr-page-title">Recommendations</h2>
          <p className="mt-1 max-w-2xl text-[14px] leading-5 text-muted-foreground">
            {formatDateLabel(state.activeDate)} · “{proposal.disruption.message}” — {proposal.disruption.resource} unavailable{" "}
            {formatRange(proposal.disruption.start, proposal.disruption.end)}.
          </p>
          {proposal.disruption.assumedWholeDay && proposal.disruption.assumedNote ? (
            <p className="mt-2 inline-block rounded-lg border border-[#C7D7FE] bg-[#EFF4FF] px-3 py-1.5 text-[13px] text-heading">
              {proposal.disruption.assumedNote}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-[#ABEFC6] bg-[#ECFDF3] px-3 py-1 font-mono text-[12px] font-medium text-[#067647]">
            {resolvedCount} resolved
          </span>
          {unresolvedCount ? (
            <span className="rounded-full border border-[#FECDCA] bg-[#FEF3F2] px-3 py-1 font-mono text-[12px] font-medium text-[#B42318]">
              {unresolvedCount} unresolved
            </span>
          ) : null}
        </div>
      </div>

      {state.applyError ? (
        <div className="flex gap-3 rounded-lg border border-[#FECDCA] bg-[#FEF3F2] px-4 py-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B42318]" />
          <div>
            <p className="text-[14px] font-semibold text-[#B42318]">Nothing was committed</p>
            <p className="mt-0.5 text-[13px] leading-5 text-foreground">{state.applyError}</p>
          </div>
        </div>
      ) : null}

      <ul className="cr-stagger space-y-4">
        {proposal.changes.map((change) => (
          <ProposalCard key={change.entryId} change={change} status={proposedStatus(change.entryId)} />
        ))}
      </ul>

      <div className="cr-panel sticky bottom-4 flex flex-wrap items-center justify-between gap-3 px-6 py-4">
        <p className="text-[13px] leading-5 text-muted-foreground">
          {allUnresolved
            ? "No class can be repaired without breaking a constraint. Recording as unresolved keeps the block and flags the class."
            : "Applying validates the proposed timetable a second time. If a changed class fails a check, nothing is committed."}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <ActionButton variant="ghost" icon={Trash2} onClick={() => dispatch({ type: "discard-proposal" })}>
            Discard
          </ActionButton>
          <ActionButton
            onClick={handleApply}
            disabled={applying}
            variant={allUnresolved ? "danger" : "primary"}
            icon={allUnresolved ? AlertTriangle : CheckCircle2}
          >
            {allUnresolved ? "Record as Unresolved" : "Apply Changes"}
          </ActionButton>
        </div>
      </div>
    </div>
  );
}
