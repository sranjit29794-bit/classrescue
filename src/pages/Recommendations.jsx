import { useEffect, useState } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, Inbox, Sparkles, Trash2 } from "lucide-react";
import ActionButton from "@/components/ActionButton";
import EmptyState from "@/components/EmptyState";
import Panel from "@/components/Panel";
import ProposalCard from "@/components/ProposalCard";
import { formatRange } from "@/lib/format";
import { useStore } from "@/store/ClassRescueContext";

const RESULT_STYLE = {
  Resolved: { icon: CheckCircle2, tone: "text-[#6EE7B7]", ring: "border-[#047857]/60 bg-[#062C22]/50" },
  "Partially Resolved": { icon: AlertTriangle, tone: "text-[#FCD34D]", ring: "border-[#B45309]/60 bg-[#451A03]/45" },
  Unresolved: { icon: AlertTriangle, tone: "text-[#FDA4AF]", ring: "border-[#BE123C]/60 bg-[#3B0A18]/50" },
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
      <div className="space-y-5">
        <div className={`cr-enter flex flex-col gap-4 rounded-[10px] border p-6 sm:flex-row sm:items-start ${style.ring}`}>
          <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#1E293B] bg-[#0D1424] ${style.tone}`}>
            <Icon className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="cr-label">Disruption outcome</p>
            <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-[#F8FAFC]">{state.applyResult.status}</h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#CBD5E1]">
              {state.applyResult.changes} class{state.applyResult.changes === 1 ? "" : "es"} were affected and{" "}
              {state.applyResult.noticesCreated} student notice{state.applyResult.noticesCreated === 1 ? "" : "s"} were generated. The timetable and every
              active block are saved.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <ActionButton to="/timetable" icon={ArrowRight}>
                View timetable
              </ActionButton>
              <ActionButton to="/notifications" variant="secondary">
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
      <div className="space-y-5">
        <div className="cr-enter">
          <h2 className="text-[26px] font-semibold leading-tight tracking-tight text-[#F8FAFC] sm:text-[30px]">Recommendations</h2>
          <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-[#94A3B8]">
            Proposed repairs appear here before anything is applied. Each card proves the replacement against every constraint.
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
    <div className="space-y-5">
      <div className="cr-enter flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[26px] font-semibold leading-tight tracking-tight text-[#F8FAFC] sm:text-[30px]">Recommendations</h2>
          <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-[#94A3B8]">
            “{proposal.disruption.message}” — {proposal.disruption.resource} unavailable {formatRange(proposal.disruption.start, proposal.disruption.end)}.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-[#047857]/60 bg-[#062C22]/70 px-2.5 py-1 font-mono text-[10.5px] text-[#6EE7B7]">
            {resolvedCount} resolved
          </span>
          {unresolvedCount ? (
            <span className="rounded-full border border-[#BE123C]/60 bg-[#3B0A18]/60 px-2.5 py-1 font-mono text-[10.5px] text-[#FDA4AF]">
              {unresolvedCount} unresolved
            </span>
          ) : null}
        </div>
      </div>

      {state.applyError ? (
        <div className="flex gap-3 rounded-[10px] border border-[#BE123C]/60 bg-[#3B0A18]/60 px-4 py-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FDA4AF]" />
          <div>
            <p className="text-[12.5px] font-semibold text-[#FDA4AF]">Nothing was committed</p>
            <p className="mt-0.5 text-[11.5px] leading-relaxed text-[#E2E8F0]">{state.applyError}</p>
          </div>
        </div>
      ) : null}

      <ul className="cr-stagger space-y-3">
        {proposal.changes.map((change) => (
          <ProposalCard key={change.entryId} change={change} status={proposedStatus(change.entryId)} />
        ))}
      </ul>

      <div className="cr-panel sticky bottom-4 flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <p className="text-[11.5px] leading-relaxed text-[#94A3B8]">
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