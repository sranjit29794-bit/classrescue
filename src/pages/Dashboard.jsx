import { AlertTriangle, ArrowRight, CalendarDays, CheckCircle2, Scissors, ShieldCheck, Sparkles, Zap } from "lucide-react";
import ActionButton from "@/components/ActionButton";
import Panel, { PanelHeader } from "@/components/Panel";
import StatCard from "@/components/StatCard";
import StatusPill from "@/components/StatusPill";
import TimetableGrid from "@/components/TimetableGrid";
import ActivityFeed from "@/components/ActivityFeed";
import { useStore } from "@/store/ClassRescueContext";
import { buildGroups, dashboardStats, recentActivity, timetableStatus } from "@/store/selectors";

const BANNER = {
  attention: {
    icon: AlertTriangle,
    ring: "border-[#BE123C]/60 bg-[#3B0A18]/50",
    tone: "text-[#FDA4AF]",
    title: "Some classes could not be repaired",
    text: "A class is still sitting on an unavailable resource. Report a new disruption or revisit the pending recommendations.",
  },
  recovered: {
    icon: ShieldCheck,
    ring: "border-[#0E7490]/60 bg-[#083344]/50",
    tone: "text-[#67E8F9]",
    title: "Timetable recovered and verified",
    text: "Every applied change passed the teacher, class, room, availability and lab checks.",
  },
  clear: {
    icon: CheckCircle2,
    ring: "border-[#047857]/60 bg-[#062C22]/50",
    tone: "text-[#6EE7B7]",
    title: "Original schedule is intact",
    text: "Nothing has been moved yet. The timetable matches the published plan.",
  },
};

export default function Dashboard() {
  const { state } = useStore();
  const status = timetableStatus(state);
  const stats = dashboardStats(state);
  const activity = recentActivity(state);
  const groups = buildGroups(state.timetable, state.original, "class");
  const banner = BANNER[status.key] || BANNER.clear;
  const BannerIcon = banner.icon;

  return (
    <div className="space-y-5">
      <div className="cr-enter flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[26px] font-semibold leading-tight tracking-tight text-[#F8FAFC] sm:text-[30px]">Operations overview</h2>
          <p className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-[#94A3B8]">
            Today runs 10 AM to 1 PM across SY-A and SY-B. Every figure below is computed directly from the live timetable.
          </p>
        </div>
        <StatusPill status={status} />
      </div>

      <section className="cr-enter rounded-[10px] border border-[#1E3A8A]/60 bg-[#0F172A] p-6 sm:p-7">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#60A5FA]">
              <Sparkles className="h-3 w-3" /> Disruption center
            </p>
            <h3 className="mt-2.5 text-xl font-semibold tracking-tight text-[#F8FAFC] sm:text-[22px]">Something broke. Let&apos;s repair the day.</h3>
            <p className="mt-2 text-[13px] leading-relaxed text-[#94A3B8]">
              Describe what changed in plain language. ClassRescue detects affected sessions, finds valid replacements, and checks every constraint
              before anything is applied.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <ActionButton to="/disrupt" size="lg" icon={Zap}>
              Open Disruption Center
            </ActionButton>
            <ActionButton to="/schedule" size="lg" variant="secondary" icon={CalendarDays}>
              Schedule
            </ActionButton>
          </div>
        </div>
      </section>

      <div className="cr-stagger grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total scheduled classes" value={stats.total} hint="Sessions in the current timetable" icon={CalendarDays} tone="blue" />
        <StatCard label="Disruptions detected" value={stats.detected} hint="Reports analysed so far" icon={AlertTriangle} tone="amber" />
        <StatCard label="Classes affected" value={stats.affected} hint="Sessions touched by those reports" icon={Scissors} tone="cyan" />
        <StatCard
          label="Disruptions resolved"
          value={stats.resolved}
          hint={stats.unresolved ? `${stats.unresolved} class${stats.unresolved > 1 ? "es" : ""} still unresolved` : "Every affected class repaired"}
          icon={CheckCircle2}
          tone={stats.unresolved ? "coral" : "emerald"}
        />
      </div>

      <div className={`flex flex-wrap items-center gap-4 rounded-[10px] border px-5 py-4 ${banner.ring}`}>
        <span className={`flex h-10 w-10 items-center justify-center rounded-lg border border-[#1E293B] bg-[#0D1424] ${banner.tone}`}>
          <BannerIcon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold text-[#F8FAFC]">{banner.title}</p>
          <p className="mt-0.5 text-[12px] leading-relaxed text-[#CBD5E1]">{banner.text}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-[#1E293B] bg-[#0D1424] px-2.5 py-1 font-mono text-[10.5px] text-[#94A3B8]">
            {stats.blocks} active block{stats.blocks === 1 ? "" : "s"}
          </span>
          {state.proposal ? (
            <ActionButton to="/recommendations" size="sm" variant="secondary">
              Pending proposal
            </ActionButton>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Panel>
          <PanelHeader
            title="Today's timetable"
            subtitle="Current schedule, grouped by section"
            action={
              <ActionButton to="/timetable" size="sm" variant="ghost">
                Full view <ArrowRight className="h-3.5 w-3.5" />
              </ActionButton>
            }
          />
          <TimetableGrid groups={groups} mode="current" compact />
        </Panel>
        <Panel className="flex flex-col">
          <PanelHeader title="Recent activity" subtitle="Newest first" action={<ActionButton to="/history" size="sm" variant="ghost">History</ActionButton>} />
          <ActivityFeed items={activity} />
        </Panel>
      </div>
    </div>
  );
}