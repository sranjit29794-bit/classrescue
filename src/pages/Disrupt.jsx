import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { AlertCircle, CheckCircle2, Search, ShieldAlert, Sparkles } from "lucide-react";
import ActionButton from "@/components/ActionButton";
import EmptyState from "@/components/EmptyState";
import Panel from "@/components/Panel";
import { EXAMPLE_SENTENCES, parseDisruption } from "@/lib/parser";
import { analyzeImpact } from "@/lib/scheduler";
import { formatRange } from "@/lib/format";
import { useStore } from "@/store/ClassRescueContext";
import { makeId } from "@/store/reducer";

function DetailRow({ label, value, mono = false }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-[#E2E8F0] pb-2 last:border-0 last:pb-0">
      <span className="cr-label">{label}</span>
      <span className={mono ? "font-mono text-[12px] text-[#0F172A]" : "text-[12.5px] font-medium text-[#0F172A]"}>{value}</span>
    </div>
  );
}

const TYPE_LABEL = { teacher: "Teacher", room: "Room", lab: "Lab" };

export default function Disrupt() {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [parsed, setParsed] = useState(null);
  const [impact, setImpact] = useState(null);
  const [recorded, setRecorded] = useState(false);

  function analyze(value) {
    const result = parseDisruption(value);
    setParsed(result);
    setRecorded(false);
    if (result.clarification) {
      setImpact(null);
      return;
    }
    setImpact(analyzeImpact({ timetable: state.timetable, blocks: state.blocks, disruption: result }));
  }

  function handleChange(event) {
    setText(event.target.value);
    setParsed(null);
    setImpact(null);
    setRecorded(false);
  }

  function fillExample(sentence) {
    setText(sentence);
    setParsed(null);
    setImpact(null);
    setRecorded(false);
  }

  function chooseOption(option) {
    setText(option);
    analyze(option);
  }

  function openRecommendations() {
    dispatch({
      type: "set-proposal",
      proposal: {
        id: makeId("proposal"),
        disruptionId: makeId("disruption"),
        disruption: parsed,
        block: impact.block,
        changes: impact.changes,
        proposedTimetable: impact.proposedTimetable,
        createdAt: Date.now(),
      },
    });
    navigate({ to: "/recommendations" });
  }

  function recordNoImpact() {
    dispatch({ type: "record-no-impact", disruption: parsed, at: Date.now() });
    setRecorded(true);
  }

  const hasImpact = impact && impact.changes.length > 0;

  return (
    <div className="space-y-5">
      <div className="cr-enter">
        <h2 className="text-[26px] font-semibold leading-tight tracking-tight text-[#0F172A] sm:text-[30px]">Report a disruption</h2>
        <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-[#64748B]">
          Say what changed. The parser reads the resource, the interval and the reason, then checks every class that overlaps.
        </p>
      </div>

      {state.proposal ? (
        <div className="flex flex-wrap items-center gap-3 rounded-[10px] border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 shadow-soft">
          <AlertCircle className="h-4 w-4 text-[#B45309]" />
          <p className="flex-1 text-[12px] text-[#334155]">
            A proposal is already waiting for approval. Analysing a new disruption will replace it.
          </p>
          <ActionButton to="/recommendations" size="sm" variant="secondary">
            Review pending
          </ActionButton>
        </div>
      ) : null}

      <Panel className="p-5 sm:p-6">
        <label htmlFor="disruption-input" className="cr-label">
          Describe the disruption
        </label>
        <textarea
          id="disruption-input"
          value={text}
          onChange={handleChange}
          rows={3}
          placeholder="Patil sir is on leave after 11."
          className="mt-2.5 w-full resize-none rounded-lg border border-[#E2E8F0] bg-white p-4 text-[14px] leading-relaxed text-[#0F172A] outline-none transition-colors placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
        />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <ActionButton onClick={() => analyze(text)} icon={Search} disabled={!text.trim()}>
            Analyze
          </ActionButton>
          <span className="text-[11px] text-[#64748B]">Nothing is committed until you approve the recommendations.</span>
        </div>

        <div className="mt-5 border-t border-[#E2E8F0] pt-4">
          <p className="cr-label">Try one</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {EXAMPLE_SENTENCES.map((sentence) => (
              <button
                key={sentence}
                type="button"
                onClick={() => fillExample(sentence)}
                className="rounded-full border border-[#E2E8F0] bg-white px-3 py-1.5 text-[11.5px] text-[#64748B] transition-colors duration-150 hover:border-[#93C5FD] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
              >
                {sentence}
              </button>
            ))}
          </div>
        </div>
      </Panel>

      {parsed && parsed.clarification ? (
        <Panel className="border-[#FDE68A] bg-[#FFFBEB] p-5">
          <div className="flex gap-3">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-[#0F172A]">{parsed.clarification}</p>
              <p className="mt-1 text-[11.5px] text-[#64748B]">Pick one to complete the request without retyping.</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {parsed.options.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => chooseOption(option)}
                    className="rounded-full border border-[#FDE68A] bg-white px-3 py-1.5 text-[11.5px] text-[#B45309] transition-colors duration-150 hover:bg-[#FEF3C7]"
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Panel>
      ) : null}

      {parsed && !parsed.clarification ? (
        <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
          <Panel className="p-5">
            <p className="cr-label">Detected</p>
            <div className="mt-3 space-y-2.5">
              <DetailRow label="Resource" value={parsed.resource} />
              <DetailRow label="Type" value={TYPE_LABEL[parsed.resourceType] || parsed.resourceType} />
              <DetailRow label="Window" value={formatRange(parsed.start, parsed.end)} mono />
              <DetailRow label="Reason" value={parsed.reason} />
            </div>
          </Panel>

          <Panel className="flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-5 py-4">
              <div>
                <h3 className="text-[15px] font-semibold tracking-tight text-[#0F172A]">Impact analysis</h3>
                <p className="mt-1 text-[11.5px] text-[#64748B]">
                  {impact.changes.length} class{impact.changes.length === 1 ? "" : "es"} affected by {parsed.resource} during{" "}
                  {formatRange(parsed.start, parsed.end)}
                </p>
              </div>
              {hasImpact ? (
                <ActionButton onClick={openRecommendations} icon={Sparkles}>
                  View Recommendations
                </ActionButton>
              ) : null}
            </div>

            {hasImpact ? (
              <ul className="divide-y divide-[#E2E8F0]">
                {impact.changes.map((change) => (
                  <li key={change.entryId} className="px-5 py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md border border-[#E2E8F0] bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[10.5px] text-[#475569]">
                          {change.class}
                        </span>
                        <span className="text-[13px] font-semibold text-[#0F172A]">{change.subject}</span>
                      </div>
                      <span className="font-mono text-[10.5px] text-[#64748B]">
                        {formatRange(change.before.start, change.before.end)} · {change.before.teacher} · {change.before.room}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#64748B]">
                      Uses {parsed.resource}, which is {parsed.reason} during {formatRange(parsed.start, parsed.end)}.
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={CheckCircle2}
                title="Nothing is scheduled there"
                description={`No class uses ${parsed.resource} during ${formatRange(parsed.start, parsed.end)}. You can still record the block so future searches respect it.`}
                action={
                  <ActionButton onClick={recordNoImpact} icon={CheckCircle2} variant="secondary">
                    Record Disruption
                  </ActionButton>
                }
              />
            )}
          </Panel>
        </div>
      ) : null}

      {recorded ? (
        <div className="flex items-center gap-3 rounded-[10px] border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 shadow-soft">
          <CheckCircle2 className="h-4 w-4 text-[#047857]" />
          <p className="text-[12px] text-[#334155]">Disruption recorded. The block now applies to every future search.</p>
        </div>
      ) : null}

      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] px-5 py-4">
          <div>
            <h3 className="text-[15px] font-semibold tracking-tight text-[#0F172A]">Active blocks</h3>
            <p className="mt-1 text-[11.5px] text-[#64748B]">Committed disruptions stay in force until you reset the demo data.</p>
          </div>
          <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 font-mono text-[10.5px] text-[#64748B]">{state.blocks.length}</span>
        </div>
        {state.blocks.length ? (
          <ul className="divide-y divide-[#E2E8F0]">
            {state.blocks.map((block) => (
              <li key={block.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-2.5">
                <span className="font-mono text-[11.5px] text-[#334155]">{block.resource}</span>
                <span className="font-mono text-[10.5px] text-[#64748B]">
                  {TYPE_LABEL[block.resourceType] || block.resourceType} · {formatRange(block.start, block.end)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-5 py-4 text-[12px] text-[#64748B]">No blocks recorded yet.</p>
        )}
      </Panel>
    </div>
  );
}