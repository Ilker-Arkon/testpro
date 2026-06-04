import {
  IconInbox,
  IconBoard,
  IconDashboard,
  IconNexus,
  IconSettings,
  IconSparkle,
} from "./Icons";
import type { ReactNode } from "react";

type NavKey = "inbox" | "board" | "dashboard" | "nexus";

const navItems: { key: NavKey; label: string; icon: ReactNode; badge?: string }[] = [
  { key: "inbox", label: "Inbox", icon: <IconInbox className="h-[18px] w-[18px]" />, badge: "3" },
  { key: "board", label: "Board", icon: <IconBoard className="h-[18px] w-[18px]" /> },
  { key: "dashboard", label: "Dashboard", icon: <IconDashboard className="h-[18px] w-[18px]" /> },
  { key: "nexus", label: "Nexus", icon: <IconNexus className="h-[18px] w-[18px]" /> },
];

type Props = {
  active: NavKey;
  onSelect: (key: NavKey) => void;
};

export default function Sidebar({ active, onSelect }: Props) {
  return (
    <aside className="hidden lg:flex w-[240px] shrink-0 flex-col p-5">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-2 pb-7">
        <div className="relative h-9 w-9 rounded-xl bg-gradient-to-br from-lilac to-teal-deep p-[1.5px] shadow-lg shadow-lilac/20">
          <div className="flex h-full w-full items-center justify-center rounded-[10px] bg-slate-925">
            <IconSparkle className="h-4 w-4 text-teal-soft" />
          </div>
        </div>
        <div className="leading-tight">
          <div className="text-[15px] font-semibold tracking-tight text-slate-50">
            Quality
          </div>
          <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
            Cockpit
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="space-y-1">
        {navItems.map((item) => {
          const isActive = item.key === active;
          return (
            <button
              key={item.key}
              onClick={() => onSelect(item.key)}
              className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-white/[0.06] text-slate-50"
                  : "text-slate-400 hover:bg-white/[0.03] hover:text-slate-200"
              }`}
            >
              {isActive && (
                <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-gradient-to-b from-lilac to-teal-deep" />
              )}
              <span
                className={`transition-colors ${
                  isActive ? "text-lilac-soft" : "text-slate-500 group-hover:text-slate-300"
                }`}
              >
                {item.icon}
              </span>
              <span className="flex-1 text-left">{item.label}</span>
              {item.badge && (
                <span className="rounded-md bg-lilac/15 px-1.5 py-0.5 text-[10px] font-semibold text-lilac-soft">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Focus card */}
      <div className="glass-subtle mb-3 rounded-2xl p-4">
        <div className="mb-2 flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-teal pulse-dot-green" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-teal-soft">
            Focus Mode
          </span>
        </div>
        <p className="text-[12px] leading-relaxed text-slate-400">
          One task at a time. Weniger Lärm, mehr Flow.
        </p>
      </div>

      {/* Settings */}
      <button className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition-all hover:bg-white/[0.03] hover:text-slate-200">
        <IconSettings className="h-[18px] w-[18px]" />
        <span>Einstellungen</span>
      </button>
    </aside>
  );
}

export type { NavKey };
