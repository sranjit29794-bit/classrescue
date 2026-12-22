import { useEffect } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { CalendarDays, Menu, Zap } from "lucide-react";
import ActionButton from "@/components/ActionButton";
import StatusPill from "@/components/StatusPill";
import { formatDateLabel, todayDateKey } from "@/lib/format";
import { useStore } from "@/store/ClassRescueContext";
import { timetableStatus } from "@/store/selectors";

const TITLES = {
  "/": "Dashboard",
  "/schedule": "Schedule",
  "/timetable": "Live Timetable",
  "/disrupt": "Disruption Center",
  "/recommendations": "Recommendations",
  "/notifications": "Notifications",
  "/history": "History",
  "/settings": "Settings",
};

export default function TopBar({ onMenu }) {
  const location = useLocation();
  const { state } = useStore();
  const status = timetableStatus(state);
  const title = TITLES[location.pathname] || "ClassRescue";
  const dateLabel = formatDateLabel(state.activeDate);
  const isToday = state.activeDate === todayDateKey();

  useEffect(() => {
    document.title = title === "ClassRescue" ? "ClassRescue" : `${title} · ClassRescue`;
  }, [title]);

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card">
      <div className="mx-auto flex w-full max-w-[1280px] items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenu}
          aria-label="Open navigation"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors duration-150 hover:bg-surface-subtle hover:text-heading lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>
        <div className="min-w-0">
          <p className="hidden text-[12px] font-medium text-muted-foreground sm:block">ClassRescue</p>
          <h1 className="truncate text-[16px] font-semibold tracking-tight text-heading">{title}</h1>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Link
            to="/schedule"
            title="Switch active date"
            className="hidden items-center gap-1.5 rounded-lg border border-border bg-surface-subtle px-3 py-1.5 text-[12px] font-medium text-heading transition-colors duration-150 hover:border-[#D0D5DD] hover:bg-card md:inline-flex"
          >
            <CalendarDays className="h-3.5 w-3.5 text-primary" />
            <span className="tabular-nums">{dateLabel}</span>
            {isToday ? <span className="rounded bg-[#EFF4FF] px-1.5 py-0.5 text-[12px] font-medium text-primary">Today</span> : null}
          </Link>
          <StatusPill status={status} />
          <ActionButton to="/disrupt" size="sm" icon={Zap} className="hidden sm:inline-flex">
            Report Disruption
          </ActionButton>
          <ActionButton to="/disrupt" size="sm" icon={Zap} aria-label="Report Disruption" className="px-2.5 sm:hidden" />
        </div>
      </div>
    </header>
  );
}
