import { useEffect, useState } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { AlertCircle, CheckCircle2, Search, ShieldAlert, Sparkles } from "lucide-react";
import ActionButton from "@/components/ActionButton";
import EmptyState from "@/components/EmptyState";
import Panel from "@/components/Panel";
import { EXAMPLE_SENTENCES, parseDisruption } from "@/lib/parser";
import { analyzeImpact } from "@/lib/scheduler";
import { formatDateLabel, formatRange } from "@/lib/format";
import { useStore } from "@/store/ClassRescueContext";
import { makeId } from "@/store/reducer";

function DetailRow({ label, value, mono = false }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border pb-2.5 last:border-0 last:pb-0">
      <span className="cr-label">{label}</span>
      <span className={mono ? "font-mono text-[13px] tabular-nums text-heading" : "text-[14px] font-medium text-heading"}>{value}</span>
    </div>
  );
}

const TYPE_LABEL = { teacher: "Teacher", room: "Room", lab: "Lab" };

export default function Disrupt() {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const search = useSearch({ strict: false });
  const initialQuery = typeof search?.q === "string" ? search.q : "";
  const [text, setText] = useState(initialQuery);
  const [parsed, setParsed] = useState(null);
  const [impact, setImpact] = useState(null);
  const [recorded, setRecorded] = useState(false);

  useEffect(() => {
    if (typeof search?.q === "string" && search.q) {
      setText(search.q);
      setParsed(null);
      setImpact(null);
      setRecorded(false);
    }
  }, [search?.q]);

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
    <div className="space-y-6">
      <div className="cr-enter">
        <h2 className="cr-page-title">Report a disruption</h2>
        <p className="mt-1 max-w-2xl text-[14px] leading-5 text-muted-foreground">
          {formatDateLabel(state.activeDate)} · Say what changed. The parser reads the resource, the interval and the reason, then checks every class
          that overlaps.
        </p>
      </div>

      {state.proposal ? (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[#FEDF89] bg-[#FFFAEB] px-4 py-3">
          <AlertCircle className="h-4 w-4 text-[#B54708]" />
          <p className="flex-1 text-[14px] text-heading">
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
          className="mt-2.5 w-full resize-none rounded-lg border border-border bg-card p-4 text-[14px] leading-5 text-heading outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <ActionButton onClick={() => analyze(text)} icon={Search} disabled={!text.trim()}>
            Analyze
          </ActionButton>
          <span className="text-[12px] text-muted-foreground">Nothing is committed until you approve the recommendations.</span>
        </div>

        <div className="mt-5 border-t border-border pt-4">
          <p className="cr-label">Try one</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {EXAMPLE_SENTENCES.map((sentence) => (
              <button
                key={sentence}
                type="button"
                onClick={() => fillExample(sentence)}
                className="rounded-full border border-border bg-surface-subtle px-3 py-1.5 text-[12px] font-medium text-foreground transition-colors duration-150 hover:border-primary/50 hover:bg-[#EFF4FF] hover:text-heading"
              >
                {sentence}
              </button>
            ))}
          </div>
        </div>
      </Panel>

      {parsed && parsed.clarification ? (
        <Panel className="border-[#FEDF89] bg-[#FFFAEB] p-5 sm:p-6">
          <div className="flex gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#B54708]" />
            <div className="min-w-0">
              <p className="text-[14px] font-semibold text-heading">{parsed.clarification}</p>
              <p className="mt-1 text-[13px] text-foreground">Pick one to complete the request without retyping.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {parsed.options.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => chooseOption(option)}
                    className="rounded-full border border-[#FEDF89] bg-card px-3 py-1.5 text-[12px] font-medium text-[#B54708] transition-colors duration-150 hover:bg-[#FEF0C7]"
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
          <Panel className="p-5 sm:p-6">
            <p className="cr-label">Detected</p>
            <div className="mt-3 space-y-2.5">
              <DetailRow label="Resource" value={parsed.resource} />
              <DetailRow label="Type" value={TYPE_LABEL[parsed.resourceType] || parsed.resourceType} />
              <DetailRow label="Window" value={formatRange(parsed.start, parsed.end)} mono />
              <DetailRow label="Reason" value={parsed.reason} />
            </div>
            {parsed.assumedWholeDay && parsed.assumedNote ? (
              <p className="mt-4 rounded-lg border border-[#C7D7FE] bg-[#EFF4FF] px-3 py-2 text-[13px] leading-5 text-heading">
                {parsed.assumedNote}
              </p>
            ) : null}
          </Panel>

          <Panel className="flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-4">
              <div>
                <h3 className="cr-section-title">Impact analysis</h3>
                <p className="mt-1 text-[13px] text-muted-foreground">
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
              <ul className="divide-y divide-border">
                {impact.changes.map((change) => (
                  <li key={change.entryId} className="px-6 py-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md border border-border bg-surface-subtle px-2 py-0.5 font-mono text-[12px] text-foreground">
                          {change.class}
                        </span>
                        <span className="text-[14px] font-semibold text-heading">{change.subject}</span>
                      </div>
                      <span className="font-mono text-[12px] tabular-nums text-muted-foreground">
                        {formatRange(change.before.start, change.before.end)} · {change.before.teacher} · {change.before.room}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[13px] leading-5 text-muted-foreground">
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
        <div className="flex items-center gap-3 rounded-lg border border-[#ABEFC6] bg-[#ECFDF3] px-4 py-3">
          <CheckCircle2 className="h-4 w-4 text-[#067647]" />
          <p className="text-[14px] text-heading">Disruption recorded. The block now applies to every future search.</p>
        </div>
      ) : null}

      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-6 py-4">
          <div>
            <h3 className="cr-section-title">Active blocks</h3>
            <p className="mt-1 text-[13px] text-muted-foreground">Committed disruptions stay in force until you reset the demo data.</p>
          </div>
          <span className="rounded-full border border-border bg-surface-subtle px-3 py-1 font-mono text-[12px] tabular-nums text-muted-foreground">
            {state.blocks.length}
          </span>
        </div>
        {state.blocks.length ? (
          <ul className="divide-y divide-border">
            {state.blocks.map((block) => (
              <li key={block.id} className="flex flex-wrap items-center justify-between gap-2 px-6 py-3">
                <span className="font-mono text-[13px] font-medium text-heading">{block.resource}</span>
                <span className="font-mono text-[12px] tabular-nums text-muted-foreground">
                  {TYPE_LABEL[block.resourceType] || block.resourceType} · {formatRange(block.start, block.end)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-6 py-4 text-[14px] text-muted-foreground">No blocks recorded yet.</p>
        )}
      </Panel>
    </div>
  );
}
