import { useState } from "react";
import Sidebar, { type NavKey } from "./components/Sidebar";
import TopBar from "./components/TopBar";
import TestCenter from "./components/TestCenter";
import ProfilePanel from "./components/ProfilePanel";
import Terminal from "./components/Terminal";

type View = "dashboard" | "inbox" | "board" | "nexus";

const META: Record<View, { title: string; subtitle: string }> = {
  dashboard: {
    title: "Dashboard",
    subtitle: "Dein Quality-Cockpit. Ein Blick, alles im Fokus.",
  },
  inbox: {
    title: "Inbox",
    subtitle: "Was auf deine Antwort wartet.",
  },
  board: {
    title: "Board",
    subtitle: "Tasks, sortiert nach Energie-Level.",
  },
  nexus: {
    title: "Nexus",
    subtitle: "Verbundene Services & Integrationen.",
  },
};

export default function App() {
  const [view, setView] = useState<View>("dashboard");
  const meta = META[view];

  return (
    <div className="aurora-bg relative min-h-screen text-slate-100">
      {/* Ambient drift blobs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="drift-1 absolute left-[-10%] top-[-5%] h-[420px] w-[420px] rounded-full bg-lilac/12 blur-[120px]" />
        <div className="drift-2 absolute right-[-10%] top-[20%] h-[460px] w-[460px] rounded-full bg-teal/10 blur-[140px]" />
      </div>

      {/* Subtle grid */}
      <div className="pointer-events-none fixed inset-0 grid-bg" />

      <div className="relative mx-auto flex max-w-[1480px]">
        {/* Sidebar */}
        <Sidebar
          active={view as NavKey}
          onSelect={(k) => setView(k as View)}
        />

        {/* Main */}
        <main className="min-w-0 flex-1">
          <TopBar title={meta.title} subtitle={meta.subtitle} />

          <div className="grid grid-cols-1 gap-5 px-4 pb-10 pt-4 sm:px-6 sm:pt-5 lg:px-8 xl:grid-cols-[1fr_320px]">
            {/* Middle column */}
            <div className="space-y-5 min-w-0">
              {view === "dashboard" && (
                <>
                  <TestCenter />
                  <Terminal />
                </>
              )}
              {view === "inbox" && <InboxView />}
              {view === "board" && <BoardView />}
              {view === "nexus" && <NexusView />}
            </div>

            {/* Right column */}
            <div className="min-w-0">
              <ProfilePanel />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}



function InboxView() {
  const items = [
    { from: "CI · Pipeline #2841", msg: "5 von 9 Kategorien grün", time: "vor 4 Min", tone: "ok" as const },
    { from: "Marit", msg: "Kannst du Visual Regression einrichten?", time: "vor 1 Std", tone: "info" as const },
    { from: "GitHub", msg: "PR #482 bereit zum Review", time: "vor 2 Std", tone: "dim" as const },
    { from: "Bot · DB-Migration", msg: "Schema-Änderung wartet auf Freigabe", time: "heute", tone: "warn" as const },
  ];
  const dotTone = {
    ok: "bg-emerald-400",
    info: "bg-lilac",
    dim: "bg-slate-500",
    warn: "bg-amber-400",
  };
  return (
    <div className="glass rounded-3xl p-6">
      <h2 className="mb-4 text-lg font-semibold tracking-tight text-slate-50">
        Inbox · 3 neue
      </h2>
      <div className="space-y-2">
        {items.map((i, idx) => (
          <div
            key={idx}
            className="flex items-center gap-3 rounded-2xl border border-white/[0.04] bg-white/[0.015] px-4 py-3 hover:bg-white/[0.03]"
          >
            <span className={`h-2 w-2 shrink-0 rounded-full ${dotTone[i.tone]}`} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium text-slate-100">
                {i.from}
              </div>
              <div className="truncate text-[12px] text-slate-500">{i.msg}</div>
            </div>
            <div className="text-[11px] font-mono text-slate-500">{i.time}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BoardView() {
  const cols = [
    { title: "Heute", items: ["E2E: Checkout", "DB-Audit: users"], color: "from-lilac to-teal-deep" },
    { title: "Diese Woche", items: ["Visual Regression Setup", "Accessibility"], color: "from-blue-400 to-cyan-400" },
    { title: "Backlog", items: ["Coverage Threshold", "DB-RLS Tests"], color: "from-slate-500 to-slate-400" },
  ];
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {cols.map((c) => (
        <div key={c.title} className="glass rounded-3xl p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-100">{c.title}</h3>
            <span className="rounded-md bg-white/5 px-1.5 py-0.5 text-[10px] font-mono text-slate-400">
              {c.items.length}
            </span>
          </div>
          <div className="space-y-2">
            {c.items.map((t) => (
              <div
                key={t}
                className="rounded-xl border border-white/[0.05] bg-white/[0.02] p-3 text-sm text-slate-200"
              >
                <div className={`mb-1.5 h-1 w-8 rounded-full bg-gradient-to-r ${c.color}`} />
                {t}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function NexusView() {
  const services = [
    { name: "GitHub", state: "ok", detail: "API · 200" },
    { name: "Postgres · primary", state: "ok", detail: "12ms ping" },
    { name: "OpenAI · evals", state: "ok", detail: "312 / 312" },
    { name: "Sentry", state: "warn", detail: "3 neue Issues" },
    { name: "Slack", state: "ok", detail: "Webhooks live" },
  ];
  return (
    <div className="glass rounded-3xl p-6">
      <h2 className="mb-4 text-lg font-semibold tracking-tight text-slate-50">
        Nexus · 5 Verbindungen
      </h2>
      <div className="space-y-2">
        {services.map((s) => (
          <div
            key={s.name}
            className="flex items-center gap-3 rounded-2xl border border-white/[0.04] bg-white/[0.015] px-4 py-3"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                s.state === "ok" ? "bg-emerald-400 pulse-dot-green" : "bg-amber-400"
              }`}
            />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium text-slate-100">{s.name}</div>
              <div className="text-[12px] text-slate-500">{s.detail}</div>
            </div>
            <div className="rounded-md border border-white/5 bg-white/[0.02] px-2 py-0.5 text-[10px] font-mono text-slate-400">
              {s.state.toUpperCase()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
