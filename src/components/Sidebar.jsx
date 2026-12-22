import { Link, useLocation } from "@tanstack/react-router";
import {
  Bell,
  CalendarClock,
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
  { to: "/schedule", label: "Schedule", icon: CalendarClock },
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
      {mobileOpen ? <div className="fixed inset-0 z-40 bg-heading/40 lg:hidden" onClick={onClose} aria-hidden="true" /> : null}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col border-r border-sidebar-border bg-sidebar transition-transform duration-200 lg:translate-x-0",
          collapsed && "lg:w-[76px]",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <Link to="/" className="flex items-center gap-3 px-4 py-5" onClick={onClose}>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-1">
            <img src="/logo.jpg" alt="ClassRescue" className="h-full w-full object-contain" />
          </span>
          <span className={cn("min-w-0", collapsed && "lg:hidden")}>
            <span className="block truncate text-[16px] font-semibold tracking-tight text-white">ClassRescue</span>
            <span className="block text-[12px] text-sidebar-foreground/75">Timetable ops</span>
          </span>
        </Link>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {NAV_ITEMS.map((item) => {
            const active = item.to === "/" ? path === "/" : path.startsWith(item.to);
            const badge = item.to === "/recommendations" && pending ? 1 : item.to === "/notifications" && noticeCount ? noticeCount : 0;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={cn(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] font-medium transition-colors duration-150",
                  active ? "bg-sidebar-accent text-white" : "text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-white"
                )}
              >
                {active ? <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-primary" /> : null}
                <item.icon className={cn("h-4 w-4 shrink-0", active ? "text-white" : "text-sidebar-foreground/75 group-hover:text-white")} />
                <span className={cn("truncate", collapsed && "lg:hidden")}>{item.label}</span>
                {badge ? (
                  <span
                    className={cn(
                      "ml-auto rounded-full bg-white/15 px-2 py-0.5 font-mono text-[12px] tabular-nums text-white",
                      collapsed && "lg:hidden"
                    )}
                  >
                    {badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-sidebar-border p-3">
          <button
            type="button"
            onClick={onToggle}
            className="hidden w-full items-center gap-3 rounded-lg px-3 py-2 text-[14px] font-medium text-sidebar-foreground transition-colors duration-150 hover:bg-sidebar-accent/60 hover:text-white lg:flex"
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            <span className={cn(collapsed && "lg:hidden")}>Collapse</span>
          </button>
          <p className={cn("px-3 pb-1 pt-2 text-[12px] leading-relaxed text-sidebar-foreground/70", collapsed && "lg:hidden")}>
            Deterministic engine. Changes apply only on approval.
          </p>
        </div>
      </aside>
    </>
  );
}
