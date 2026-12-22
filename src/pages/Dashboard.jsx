import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { AlertTriangle, ArrowRight, CalendarDays, CheckCircle2, Database, Scissors, ShieldCheck, Sparkles } from "lucide-react";
import ActionButton from "@/components/ActionButton";
import Panel, { PanelHeader } from "@/components/Panel";
import StatCard from "@/components/StatCard";
import TimetableGrid from "@/components/TimetableGrid";
import ActivityFeed from "@/components/ActivityFeed";
import { formatDateLabel } from "@/lib/format";
import { EXAMPLE_SENTENCES } from "@/lib/parser";
import { useStore } from "@/store/ClassRescueContext";
import { buildGroups, dashboardStats, recentActivity, timetableStatus } from "@/store/selectors";

const BANNER = {
  attention: {
    icon: AlertTriangle,
    ring: "border-[#FECDCA] bg-[#FEF3F2]",
    tone: "text-[#B42318]",
    title: "Some classes could not be repaired",
    text: "A class is still sitting on an unavailable resource. Report a new disruption or revisit the pending recommendations.",
  },
  recovered: {
    icon: ShieldCheck,
    ring: "border-[#C7D7FE] bg-[#EFF4FF]",
    tone: "text-primary",
    title: "Timetable recovered and verified",
    text: "Every applied change passed the teacher, class, room, availability and lab checks.",
  },
  clear: {
    icon: CheckCircle2,
    ring: "border-[#ABEFC6] bg-[#ECFDF3]",
    tone: "text-[#067647]",
    title: "Original schedule is intact",
    text: "Nothing has been moved yet. The timetable matches the published plan.",
  },
};

export default function Dashboard() {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const [demoLoaded, setDemoLoaded] = useState(false);

  const status = timetableStatus(state);
  const stats = dashboardStats(state);
  const activity = recentActivity(state);
  const groups = buildGroups(state.timetable, state.original, "class");
  const banner = BANNER[status.key] || BANNER.clear;
  const BannerIcon = banner.icon;

  function handleLoadDemo() {
    dispatch({ type: "load-demo-data" });
    setDemoLoaded(true);
  }

  return (
    <div className="space-y-6">
      <div className="cr-enter flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="cr-page-title">Operations overview</h2>
          <p className="mt-1 text-[14px] leading-5 text-muted-foreground">
            {formatDateLabel(state.activeDate)} · 10 AM to 1 PM across SY-A and SY-B. Live metrics computed from the active schedule.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ActionButton to="/disrupt" size="sm">
            Open Disruption Center
          </ActionButton>
          <ActionButton to="/schedule" size="sm" variant="secondary" icon={CalendarDays}>
            Schedule
          </ActionButton>
          <ActionButton size="sm" variant="secondary" icon={Database} onClick={handleLoadDemo}>
            Load demo data
          </ActionButton>
        </div>
      </div>

      {demoLoaded ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#C7D7FE] bg-[#EFF4FF] px-4 py-3">
          <p className="text-[14px] text-heading">
            Sample data loaded for the previous three weekdays. Today stays untouched.
          </p>
          <div className="flex items-center gap-2">
            <ActionButton to="/schedule" size="sm" variant="secondary">
              View in Schedule
            </ActionButton>
            <ActionButton to="/history" size="sm" variant="ghost">
              View History
            </ActionButton>
          </div>
        </div>
      ) : null}

      <div className="cr-stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Scheduled classes" value={stats.total} hint="Sessions in the active timetable" icon={CalendarDays} tone="blue" />
        <StatCard label="Disruptions logged" value={stats.detected} hint="Reports analysed so far" icon={AlertTriangle} tone="amber" />
        <StatCard label="Classes affected" value={stats.affected} hint="Sessions touched by reports" icon={Scissors} tone="cyan" />
        <StatCard
          label="Disruptions resolved"
          value={stats.resolved}
          hint={stats.unresolved ? `${stats.unresolved} class${stats.unresolved > 1 ? "es" : ""} unresolved` : "Every affected class repaired"}
          icon={CheckCircle2}
          tone={stats.unresolved ? "coral" : "emerald"}
        />
      </div>

      <div className={`flex flex-wrap items-center gap-4 rounded-lg border px-5 py-4 ${banner.ring}`}>
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-card ${banner.tone}`}>
          <BannerIcon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[14px] font-semibold text-heading">{banner.title}</p>
          <p className="mt-0.5 text-[14px] leading-5 text-foreground">{banner.text}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-border bg-card px-3 py-1 font-mono text-[12px] tabular-nums text-muted-foreground">
            {stats.blocks} active block{stats.blocks === 1 ? "" : "s"}
          </span>
          {state.proposal ? (
            <ActionButton to="/recommendations" size="sm" variant="secondary">
              Pending proposal
            </ActionButton>
          ) : null}
        </div>
      </div>

      <Panel>
        <PanelHeader
          title="Try it"
          subtitle="Click a sample report to open the Disruption Center with the text prefilled"
          action={
            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-primary">
              <Sparkles className="h-3.5 w-3.5" /> Interactive samples
            </span>
          }
        />
        <div className="flex flex-wrap gap-2 p-5 sm:p-6">
          {EXAMPLE_SENTENCES.map((sentence) => (
            <button
              key={sentence}
              type="button"
              onClick={() => navigate({ to: "/disrupt", search: { q: sentence } })}
              className="rounded-full border border-border bg-surface-subtle px-3.5 py-2 text-[13px] font-medium text-heading transition-colors duration-150 hover:border-primary/50 hover:bg-[#EFF4FF] hover:text-primary"
            >
              {sentence}
            </button>
          ))}
        </div>
      </Panel>

      <Panel>
        <PanelHeader
          title={`Timetable for ${formatDateLabel(state.activeDate)}`}
          subtitle="Current schedule grouped by section"
          action={
            <ActionButton to="/timetable" size="sm" variant="ghost">
              Full view <ArrowRight className="h-4 w-4" />
            </ActionButton>
          }
        />
        <TimetableGrid groups={groups} mode="current" compact />
      </Panel>

      <Panel>
        <PanelHeader
          title="Recent activity"
          subtitle="Newest disruption reports and outcomes"
          action={
            <ActionButton to="/history" size="sm" variant="ghost">
              History <ArrowRight className="h-4 w-4" />
            </ActionButton>
          }
        />
        <ActivityFeed items={activity} />
      </Panel>
    </div>
  );
}
