import { useEffect } from "react";
import { useLocation } from "@tanstack/react-router";
import { Menu, Zap } from "lucide-react";
import ActionButton from "@/components/ActionButton";
import StatusPill from "@/components/StatusPill";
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

  useEffect(() => {
    document.title = title === "ClassRescue" ? "ClassRescue" : `${title} · ClassRescue`;
  }, [title]);

  return (
    <header className="sticky top-0 z-30 border-b border-[#162033] bg-[#0B1120]">
      <div className="mx-auto flex w-full max-w-[1280px] items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenu}
          aria-label="Open navigation"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#1E293B] bg-[#111827] text-[#94A3B8] transition-colors duration-150 hover:bg-[#162033] hover:text-[#F8FAFC] lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>
        <div className="min-w-0">
          <p className="cr-label hidden sm:block">ClassRescue</p>
          <h1 className="truncate text-[15px] font-semibold tracking-tight text-[#F8FAFC] sm:text-base">{title}</h1>
        </div>
        <div className="ml-auto flex items-center gap-2">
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