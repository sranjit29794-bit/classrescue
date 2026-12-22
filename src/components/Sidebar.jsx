import { Link, useLocation } from "@tanstack/react-router";
import {
  Bell,
  CalendarRange,
  History as HistoryIcon,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Settings as SettingsIcon,
  Sparkles,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useStore } from "@/store/ClassRescueContext";

export const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/timetable", label: "Live Timetable", icon: CalendarRange },
  { to: "/disrupt", label: "Disruption Center", icon: Zap },
  { to: "/recommendations", label: "Recommendations", icon: Sparkles },
  { to: "/notifications", label: "Notifications", icon: Bell },
  { to: "/history", label: "History", icon: HistoryIcon },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
];

export default function Sidebar({ collapsed, onToggle, mobileOpen, onClose }) {
  const location = useLocation();
  const { state } = useStore();
  const path = location.pathname;
  const pending = Boolean(state.proposal);
  const noticeCount = state.notices.filter((n) => !n.superseded).length;

  return (
    <>
      {mobileOpen ? <div className="fixed inset-0 z-40 bg-[#0F172A]/40 lg:hidden" onClick={onClose} aria-hidden="true" /> : null}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col border-r border-[#0F1E36] bg-[#0F1E36] transition-transform duration-200 lg:translate-x-0",
          collapsed && "lg:w-[76px]",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <Link to="/" className="flex items-center gap-3 px-4 py-5" onClick={onClose}>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2563EB]">
            <Zap className="h-4 w-4 text-white" strokeWidth={2.4} />
          </span>
          <span className={cn("min-w-0", collapsed && "lg:hidden")}>
            <span className="block truncate text-[15px] font-semibold tracking-tight text-white">ClassRescue</span>
            <span className="block text-[10px] uppercase tracking-[0.16em] text-[#94A3B8]">Timetable ops</span>
          </span>
        </Link>

        <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 pb-4">
          {NAV_ITEMS.map((item) => {
            const active = item.to === "/" ? path === "/" : path.startsWith(item.to);
            const badge = item.to === "/recommendations" && pending ? 1 : item.to === "/notifications" && noticeCount ? noticeCount : 0;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={cn(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors duration-150",
                  active ? "bg-[#1D3557] text-white" : "text-[#CBD5E1] hover:bg-[#1D3557]/60 hover:text-white"
                )}
              >
                {active ? <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#2563EB]" /> : null}
                <item.icon className={cn("h-4 w-4 shrink-0", active ? "text-white" : "text-[#94A3B8] group-hover:text-white")} />
                <span className={cn("truncate", collapsed && "lg:hidden")}>{item.label}</span>
                {badge ? (
                  <span className={cn("ml-auto rounded-full bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-white", collapsed && "lg:hidden")}>
                    {badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[#1D3557] p-2.5">
          <button
            type="button"
            onClick={onToggle}
            className="hidden w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[12px] font-medium text-[#CBD5E1] transition-colors duration-150 hover:bg-[#1D3557]/60 hover:text-white lg:flex"
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            <span className={cn(collapsed && "lg:hidden")}>Collapse</span>
          </button>
          <p className={cn("px-3 pb-1 pt-2 text-[10px] leading-relaxed text-[#94A3B8]", collapsed && "lg:hidden")}>
            Deterministic repair engine. Nothing changes without your approval.
          </p>
        </div>
      </aside>
    </>
  );
}