import { useState, useEffect } from "react";
import {
  IconCheck,
  IconCircle,
  IconPlay,
  IconCpu,
  IconShield,
  IconZap,
  IconAlert,
  IconRefresh,
  IconChart,
  IconSend,
} from "./Icons";

type TestStatus = "active" | "missing";

type TestCategory = {
  id: string;
  name: string;
  hint: string;
  status: TestStatus;
  count?: string;
  icon: React.ReactNode;
  accent: string;
  suiteKey: "unit" | "smoke" | "all" | "visual" | "rls" | "a11y" | "coverage" | "pwa" | "email" | "load";
  tests: { name: string; duration: string; status: "passed" | "failed" | "pending" }[];
};

const initialCategories: TestCategory[] = [
  {
    id: "rls",
    name: "T1 DB-RLS Tests",
    hint: "pgTAP · Row-Level Security",
    status: "active",
    count: "126 Asserts",
    icon: <IconShield className="h-3.5 w-3.5" />,
    accent: "text-teal-soft",
    suiteKey: "rls",
    tests: [
      { name: "00001_rls_profiles.sql", duration: "12ms", status: "passed" },
      { name: "00002_rls_tasks.sql", duration: "14ms", status: "passed" },
      { name: "00003_rls_columns.sql", duration: "8ms", status: "passed" },
      { name: "00017_rls_showcase_assets.sql", duration: "11ms", status: "passed" },
    ]
  },
  {
    id: "visual",
    name: "T2 Visuelle Regression",
    hint: "Playwright · Pixel-Diff",
    status: "active",
    count: "10 Screenshots",
    icon: <IconPlay className="h-3.5 w-3.5" />,
    accent: "text-teal-soft",
    suiteKey: "visual",
    tests: [
      { name: "login-view.spec.js", duration: "1.2s", status: "passed" },
      { name: "board-kanban.spec.js", duration: "1.8s", status: "passed" },
      { name: "calendar-view.spec.js", duration: "1.1s", status: "passed" },
      { name: "dashboard-analytics.spec.js", duration: "1.5s", status: "passed" },
    ]
  },
  {
    id: "unit",
    name: "T3 Komponenten-Tests",
    hint: "RTL + Vitest · 84 Tests",
    status: "active",
    count: "84 passed",
    icon: <IconCpu className="h-3.5 w-3.5" />,
    accent: "text-teal-soft",
    suiteKey: "unit",
    tests: [
      { name: "Toast.test.jsx", duration: "15ms", status: "passed" },
      { name: "CardWrapper.test.jsx", duration: "12ms", status: "passed" },
      { name: "LevelUpToast.test.jsx", duration: "18ms", status: "passed" },
      { name: "taskRules.test.js", duration: "8ms", status: "passed" },
    ]
  },
  {
    id: "coverage",
    name: "T4 Code-Coverage",
    hint: "@vitest/coverage-v8 · HTML+LCov",
    status: "active",
    count: "~5% Lines",
    icon: <IconChart className="h-3.5 w-3.5" />,
    accent: "text-teal-soft",
    suiteKey: "coverage",
    tests: [
      { name: "coverage/index.html", duration: "—", status: "passed" },
      { name: "lcov.info (CI-ready)", duration: "—", status: "passed" },
    ]
  },
  {
    id: "security",
    name: "T5 Security-Audits",
    hint: "npm audit · Dependency-CVEs",
    status: "active",
    count: "8 CVEs found",
    icon: <IconAlert className="h-3.5 w-3.5" />,
    accent: "text-amber-400",
    suiteKey: "all",
    tests: [
      { name: "npm audit --moderate", duration: "3.1s", status: "passed" },
      { name: "npm audit fix (dry-run)", duration: "2.4s", status: "passed" },
    ]
  },
  {
    id: "a11y",
    name: "T6 Barrierefreiheit",
    hint: "@axe-core/playwright · WCAG 2.1",
    status: "active",
    count: "3 Views gescannt",
    icon: <IconCheck className="h-3.5 w-3.5" />,
    accent: "text-teal-soft",
    suiteKey: "a11y",
    tests: [
      { name: "a11y login page", duration: "450ms", status: "passed" },
      { name: "a11y board page", duration: "890ms", status: "passed" },
      { name: "a11y dashboard", duration: "720ms", status: "passed" },
    ]
  },
  {
    id: "load",
    name: "T7 Last- & Stresstests",
    hint: "Artillery.io · API-Szenarien",
    status: "active",
    count: "260 Requests",
    icon: <IconZap className="h-3.5 w-3.5" />,
    accent: "text-teal-soft",
    suiteKey: "all",
    tests: [
      { name: "Health Check (200 OK)", duration: "4ms", status: "passed" },
      { name: "Task List (5 VUs)", duration: "12ms", status: "passed" },
      { name: "Profile Read (3 VUs)", duration: "8ms", status: "passed" },
    ]
  },
  {
    id: "pwa",
    name: "T8 PWA/Offline-Tests",
    hint: "Playwright · SW + Cache",
    status: "active",
    count: "5 passed",
    icon: <IconPlay className="h-3.5 w-3.5" />,
    accent: "text-teal-soft",
    suiteKey: "pwa",
    tests: [
      { name: "SW registration", duration: "0.8s", status: "passed" },
      { name: "Manifest + Meta Tags", duration: "0.3s", status: "passed" },
      { name: "Offline Fallback", duration: "1.1s", status: "passed" },
    ]
  },
  {
    id: "email",
    name: "T9 E-Mail-Templates",
    hint: "Mailpit · Rendering-Check",
    status: "active",
    count: "3 Tests",
    icon: <IconCheck className="h-3.5 w-3.5" />,
    accent: "text-teal-soft",
    suiteKey: "email",
    tests: [
      { name: "Template Rendering", duration: "2.1s", status: "passed" },
      { name: "Required Elements", duration: "1.8s", status: "passed" },
      { name: "Mailpit API Check", duration: "0.2s", status: "passed" },
    ]
  },
  {
    id: "e2e",
    name: "E2E UI-Tests",
    hint: "Playwright · 23 Specs · 5 Browser",
    status: "active",
    count: "23 Specs",
    icon: <IconPlay className="h-3.5 w-3.5" />,
    accent: "text-teal-soft",
    suiteKey: "smoke",
    tests: [
      { name: "smoke-login.spec.js", duration: "2.1s", status: "passed" },
      { name: "auth-flows.spec.js", duration: "3.4s", status: "passed" },
      { name: "kanban-board-dnd.spec.js", duration: "1.9s", status: "passed" },
      { name: "pwa-offline.spec.js", duration: "2.8s", status: "passed" },
    ]
  },
  {
    id: "db",
    name: "DB-Audits (Drift)",
    hint: "Schema-Integrität · Staging vs Live",
    status: "active",
    count: "Clean",
    icon: <IconCheck className="h-3.5 w-3.5" />,
    accent: "text-teal-soft",
    suiteKey: "all",
    tests: [
      { name: "audit:snapshot", duration: "2.1s", status: "passed" },
      { name: "audit:diff", duration: "1.4s", status: "passed" },
      { name: "audit:check", duration: "3.2s", status: "passed" },
    ]
  },
];

function LoadingSpinner({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg className={`animate-spin ${className}`} fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3.5" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
    </svg>
  );
}

export default function TestCenter() {
  const backendUrl = "http://localhost:5173";  // App-Werkstatt dev server (TestPro runs on :5174)
  const [selectedCat, setSelectedCat] = useState<TestCategory>(initialCategories[0]);
  const [viewMode, setViewMode] = useState<"preview" | "terminal">("preview");

  const [isRunning, setIsRunning] = useState(false);
  const [testStatus, setTestStatus] = useState<"idle" | "running" | "passed" | "failed">("idle");
  const [lastCheck, setLastCheck] = useState<string>("vor 4 Min");
  const [terminalOutput, setTerminalOutput] = useState<string[]>([]);
  const [parsedTests, setParsedTests] = useState<Record<string, { name: string; duration: string; status: "passed" | "failed" | "pending" }[]>>({});
  
  // Database Drifts list & accordion status
  const [dbDrifts, setDbDrifts] = useState<{
    bereich: string;
    objekt: string;
    live: string;
    staging: string;
    risk: string;
    fix: string;
    evidence: string;
  }[]>([]);
  const [expandedDriftIndex, setExpandedDriftIndex] = useState<number | null>(null);

  // Sync database drifts from staging/live compare report
  useEffect(() => {
    const fetchDrifts = async () => {
      try {
        const res = await fetch(`${backendUrl}/__toolkit/db-audits/drifts`);
        if (res.ok) {
          const data = await res.json();
          setDbDrifts(data);
        }
      } catch (err) {
        // Backend offline or drift report missing
      }
    };
    fetchDrifts();
  }, [backendUrl, testStatus]);

  // Settings State
  const [schedulerInterval, setSchedulerInterval] = useState<string>("hourly");
  const [autoRunOnStart, setAutoRunOnStart] = useState<boolean>(true);
  const [desktopNotifications, setDesktopNotifications] = useState<boolean>(true);
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Sync test runner status from backend bridge
  useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await fetch(`${backendUrl}/__toolkit/tests/status`);
        if (res.ok) {
          const data = await res.json();
          setIsRunning(data.isRunning);
          setTestStatus(data.status);
          if (data.output && data.output.length > 0) {
            setTerminalOutput(data.output);
          }
          if (data.status === "passed") {
            setLastCheck("Gerade eben");
          }
        }
      } catch (err) {
        // Backend offline
      }
    };

    checkStatus();
    const interval = setInterval(checkStatus, 2000);
    return () => clearInterval(interval);
  }, [backendUrl]);

  // Dynamic log parser to connect raw terminal outputs with visual preview lists
  useEffect(() => {
    if (terminalOutput.length === 0) return;

    const newParsed: Record<string, { name: string; duration: string; status: "passed" | "failed" | "pending" }[]> = {
      unit: [],
      e2e: [],
      ai: [],
      sql: [],
      db: []
    };

    terminalOutput.forEach(line => {
      const cleaned = line.replace(/\x1B\[\d+m/g, ""); // strip ANSI escape color codes
      
      // 1. Playwright format parsing (E2E-Tests / Smoke):
      const pwMatch = cleaned.match(/(✓|✘|❌|PASS|FAIL)\s+\d*\s*\[(?:chromium|firefox|webkit|Mobile Chrome|Mobile Safari)\]\s*›\s*(?:specs\/|src\/)?([\w\-_./]+\.(?:spec|test)\.(?:ts|js|tsx|jsx))(?::\d+:\d+)?\s*›\s*.*?\(([\d.]+\s*\w+)\)/i);
      if (pwMatch) {
        const statusIcon = pwMatch[1];
        const fileName = pwMatch[2].split('/').pop() || pwMatch[2]; // basename
        const duration = pwMatch[3];
        const status = (statusIcon === "✓" || statusIcon.toUpperCase() === "PASS") ? "passed" : "failed";
        
        if (!newParsed.e2e.some(t => t.name === fileName)) {
          newParsed.e2e.push({ name: fileName, duration, status });
        }
      }

      // 2. Vitest / Jest format parsing (Unit-Tests / SQL):
      const vitestMatch = cleaned.match(/(✓|❌|FAIL|PASS)\s+(?:src\/)?([\w\-_./]+\.(?:test|spec)\.(?:ts|js|tsx|jsx))\s*\(?([\d.]+\s*\w+)?\)?/i);
      if (vitestMatch) {
        const statusIcon = vitestMatch[1];
        const fileName = vitestMatch[2].split('/').pop() || vitestMatch[2];
        const duration = vitestMatch[3] || "10ms";
        const status = (statusIcon === "✓" || statusIcon.toUpperCase() === "PASS") ? "passed" : "failed";

        if (!newParsed.unit.some(t => t.name === fileName)) {
          newParsed.unit.push({ name: fileName, duration, status });
        }
      }

      // 3. SQL Guard check logs:
      const sqlMatch = cleaned.match(/sql:guard\s+scanned\s+([\w\-_.]+\.sql)\s*-\s*(OK|FAIL)/i);
      if (sqlMatch) {
        const fileName = sqlMatch[1];
        const status = sqlMatch[2].toUpperCase() === "OK" ? "passed" : "failed";
        if (!newParsed.sql.some(t => t.name === fileName)) {
          newParsed.sql.push({ name: fileName, duration: "8ms", status });
        }
      }

      // 4. DB schema Drift logs:
      const driftMatch = cleaned.match(/([\w\-_.]+\.dart)\s+matches\s+staging\s+schema\s*\(?([\d.]+\s*\w+)?\)?/i);
      if (driftMatch) {
        const fileName = driftMatch[1];
        const duration = driftMatch[2] || "42ms";
        if (!newParsed.db.some(t => t.name === fileName)) {
          newParsed.db.push({ name: fileName, duration, status: "passed" });
        }
      }
    });

    // Save parsed results
    setParsedTests(prev => {
      const updated = { ...prev };
      Object.keys(newParsed).forEach(key => {
        if (newParsed[key].length > 0) {
          updated[key] = newParsed[key];
        }
      });
      return updated;
    });
  }, [terminalOutput]);

  // Read/Save Settings locally
  useEffect(() => {
    const savedInterval = localStorage.getItem("testpro_scheduler");
    const savedAutoRun = localStorage.getItem("testpro_autorun");
    const savedNotify = localStorage.getItem("testpro_notify");

    if (savedInterval) setSchedulerInterval(savedInterval);
    if (savedAutoRun) setAutoRunOnStart(savedAutoRun === "true");
    if (savedNotify) setDesktopNotifications(savedNotify === "true");
  }, []);

  const handleSaveSettings = async () => {
    localStorage.setItem("testpro_scheduler", schedulerInterval);
    localStorage.setItem("testpro_autorun", String(autoRunOnStart));
    localStorage.setItem("testpro_notify", String(desktopNotifications));

    try {
      await fetch(`${backendUrl}/__toolkit/tests/config`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hourlyEnabled: schedulerInterval === "hourly" })
      });
    } catch (err) {
      console.warn("Settings sync warning:", err);
    }

    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2000);
  };

  // Run the selected test category suite
  const handleRunSuite = async () => {
    if (isRunning) return;

    // Reset results for this suite to empty so we show dynamic spinner execution from scratch!
    setParsedTests(prev => ({
      ...prev,
      [selectedCat.id]: []
    }));

    setIsRunning(true);
    setTestStatus("running");
    setTerminalOutput([`> Starting selected test suite: ${selectedCat.name} ...`]);

    try {
      await fetch(`${backendUrl}/__toolkit/tests/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ suite: selectedCat.suiteKey })
      });
      // Switch to terminal automatically to show logs
      setViewMode("terminal");
    } catch (err) {
      console.error("Run suite error:", err);
      setIsRunning(false);
      setTestStatus("failed");
    }
  };

  // Check which suite is currently executing based on logs and category
  const getRunningSuite = (): "unit" | "smoke" | "all" | "visual" | "rls" | "a11y" | "coverage" | "pwa" | "email" | "load" | null => {
    if (!isRunning) return null;
    
    // Look at first few lines of terminalOutput
    for (let i = 0; i < Math.min(10, terminalOutput.length); i++) {
      const line = terminalOutput[i];
      if (line.includes("test:unit") || line.includes("suite: UNIT") || line.includes("test suite: UNIT")) return "unit";
      if (line.includes("test:smoke") || line.includes("suite: SMOKE") || line.includes("test suite: SMOKE")) return "smoke";
      if (line.includes("test:visual") || line.includes("suite: VISUAL") || line.includes("test suite: VISUAL")) return "visual";
      if (line.includes("test:rls") || line.includes("suite: RLS") || line.includes("test suite: RLS")) return "rls";
      if (line.includes("test:a11y") || line.includes("suite: A11Y") || line.includes("test suite: A11Y")) return "a11y";
      if (line.includes("test:coverage") || line.includes("suite: COVERAGE") || line.includes("test suite: COVERAGE")) return "coverage";
      if (line.includes("test:all") || line.includes("suite: ALL") || line.includes("test suite: ALL")) return "all";
    }
    
    // Fallback to active select key
    return selectedCat.suiteKey;
  };

  const activeSuite = getRunningSuite();

  // Helper to know if a specific category is currently executing
  const isCategoryRunning = (cat: TestCategory) => {
    if (!isRunning) return false;
    if (activeSuite === "all") return true;
    return activeSuite === cat.suiteKey;
  };

  const activeCategories = initialCategories.filter(c => c.status === "active");
  const missingCategories = initialCategories.filter(c => c.status === "missing");

  // Determine current category tests list with running/live states
  const getCatTests = (cat: TestCategory) => {
    const isCatRunning = isCategoryRunning(cat);
    
    // If the category is running and we have parsed tests, merge them.
    // Otherwise show loading spinner for all uncompleted tests.
    if (isCatRunning) {
      const parsed = parsedTests[cat.id] || [];
      return cat.tests.map(orig => {
        const match = parsed.find(p => p.name === orig.name);
        if (match) {
          return match;
        }
        return { name: orig.name, duration: "läuft...", status: "pending" as const };
      });
    }

    // Static fallback or past results
    if (parsedTests[cat.id] && parsedTests[cat.id].length > 0) {
      return parsedTests[cat.id];
    }
    
    if (cat.id === "e2e" && testStatus === "failed") {
      return cat.tests.map(t => 
        t.name === "payment_gateway.spec.ts" ? { ...t, status: "failed" as const } : t
      );
    }
    return cat.tests.map(t => ({ ...t, status: t.status === "pending" ? "pending" as const : "passed" as const }));
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      
      {/* ================= LEFT COLUMN: Categories & Settings ================= */}
      <div className="lg:col-span-5 space-y-5">
        
        {/* Categories panel */}
        <section className="glass rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Test-Abdeckung & Status
            </div>
            <span className="rounded bg-teal/10 px-2 py-0.5 text-[10px] font-semibold text-teal-soft uppercase">
              Abgedeckt: {activeCategories.length} / {initialCategories.length}
            </span>
          </div>

          {/* Abgedeckte Test-Suiten (Aktiv) */}
          <div className="space-y-2">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Abgedeckte Test-Suiten (Aktiv)
            </div>
            <div className="space-y-1.5">
              {activeCategories.map((cat) => {
                const isSelected = selectedCat.id === cat.id;
                const running = isCategoryRunning(cat);
                const hasFail = cat.id === "e2e" && testStatus === "failed" && !running;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCat(cat)}
                    className={`w-full text-left flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 transition duration-150 relative overflow-hidden ${
                      isSelected
                        ? "border-teal-deep/30 bg-teal/5 shadow-inner"
                        : "border-white/[0.04] bg-white/[0.015] hover:bg-white/[0.035]"
                    } ${running ? "border-amber-400/20 bg-amber-400/[0.02]" : ""}`}
                  >
                    {/* Pulsing indicator if running */}
                    {running && (
                      <span className="absolute inset-0 bg-gradient-to-r from-amber-400/5 to-transparent animate-pulse pointer-events-none" />
                    )}

                    <div className="flex items-center gap-3 min-w-0 relative">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                        running 
                          ? 'bg-amber-400/10 text-amber-300' 
                          : isSelected 
                          ? 'bg-teal/15 text-teal-soft' 
                          : 'bg-white/[0.04] text-slate-400'
                      }`}>
                        {running ? <LoadingSpinner className="h-3.5 w-3.5 text-amber-300" /> : cat.icon}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-100">{cat.name}</div>
                        <div className="text-[10px] text-slate-500 truncate">{cat.hint}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 relative">
                      {running ? (
                        <>
                          <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-ping" />
                          <span className="text-[10px] font-semibold text-amber-300 font-mono">LÄUFT...</span>
                        </>
                      ) : (
                        <>
                          <span className={`h-1.5 w-1.5 rounded-full ${hasFail ? 'bg-red-400 animate-ping' : 'bg-emerald-400'}`} />
                          <span className={`text-[10px] font-mono ${hasFail ? 'text-red-400' : 'text-slate-400'}`}>
                            {hasFail ? "1 Fehler" : cat.count}
                          </span>
                        </>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ausstehende Test-Suiten (Ziele) */}
          <div className="space-y-2 pt-2">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Ausstehende Test-Suiten (Ziele)
            </div>
            <div className="space-y-1.5">
              {missingCategories.map((cat) => {
                const isSelected = selectedCat.id === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCat(cat)}
                    className={`w-full text-left flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 transition duration-150 ${
                      isSelected
                        ? "border-blue-400/30 bg-blue-400/5 shadow-inner"
                        : "border-blue-400/10 bg-blue-400/[0.015] hover:bg-blue-400/[0.035]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${isSelected ? 'bg-blue-400/15 text-blue-300' : 'bg-blue-400/5 text-blue-400/60'}`}>
                        {cat.icon}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-200">{cat.name}</div>
                        <div className="text-[10px] text-slate-500 truncate">{cat.hint}</div>
                      </div>
                    </div>
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-400/50" />
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Automatisierungs-panel */}
        <section className="glass rounded-3xl p-5 space-y-4">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400 border-b border-white/5 pb-2">
            Automatisierungs-Panel
          </div>
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-400">Intervall</label>
              <select
                value={schedulerInterval}
                onChange={(e) => setSchedulerInterval(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-900/60 px-3 py-2 text-xs text-slate-200 focus:outline-none"
              >
                <option value="manual">Manuell (Kein Auto-Test)</option>
                <option value="hourly">Stündlicher Auto-Test</option>
                <option value="daily">Täglicher Auto-Test</option>
              </select>
            </div>

            <div className="flex items-center justify-between py-1">
              <span className="text-[11px] font-semibold text-slate-400">Desktop-Meldungen</span>
              <input
                type="checkbox"
                id="notify-check"
                checked={desktopNotifications}
                onChange={(e) => setDesktopNotifications(e.target.checked)}
                className="sr-only toggle-switch-checkbox"
              />
              <label
                htmlFor="notify-check"
                className="toggle-switch-label w-8 h-4.5 bg-white/10 rounded-full border border-white/5 flex items-center p-0.5 cursor-pointer"
              >
                <span className="toggle-switch-inner w-3 h-3 rounded-full bg-slate-400 transition" />
              </label>
            </div>

            <button
              onClick={handleSaveSettings}
              className="w-full glass-active rounded-xl py-2 text-xs font-semibold text-slate-50 transition hover:brightness-110 flex items-center justify-center gap-1.5"
            >
              <IconRefresh className="h-3 w-3" />
              {settingsSaved ? "Gespeichert!" : "Konfiguration sichern"}
            </button>
          </div>
        </section>
      </div>

      {/* ================= RIGHT COLUMN: Selected Category Detail Cockpit ================= */}
      <div className="lg:col-span-7">
        <section className={`glass rounded-3xl p-5 sm:p-6 space-y-4 h-full flex flex-col justify-between ${
          testStatus === "failed" && selectedCat.id === "e2e" ? "border-red-500/20" : ""
        }`}>
          
          <div className="space-y-4">
            {/* Top Area: Selected Name + Play Button */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`h-1.5 w-1.5 rounded-full ${
                    isCategoryRunning(selectedCat) 
                      ? 'bg-amber-400 animate-pulse' 
                      : selectedCat.status === 'active' 
                      ? (testStatus === 'failed' && selectedCat.id === 'e2e' ? 'bg-red-400' : 'bg-teal pulse-dot-green') 
                      : 'bg-blue-400'
                  }`} />
                  <h2 className="text-base font-bold text-slate-50">{selectedCat.name}</h2>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">{selectedCat.hint} · Suite: {selectedCat.suiteKey}</p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <div className="glass-subtle flex rounded-lg p-0.5">
                  <button
                    onClick={() => setViewMode("preview")}
                    className={`rounded-md px-2.5 py-1 text-[10px] font-bold transition ${
                      viewMode === "preview" ? "bg-white/10 text-slate-50" : "text-slate-400"
                    }`}
                  >
                    Vorschau
                  </button>
                  <button
                    onClick={() => setViewMode("terminal")}
                    className={`rounded-md px-2.5 py-1 text-[10px] font-bold transition ${
                      viewMode === "terminal" ? "bg-white/10 text-slate-50" : "text-slate-400"
                    }`}
                  >
                    Terminal
                  </button>
                </div>

                {/* RUN play button */}
                <button
                  onClick={handleRunSuite}
                  disabled={isRunning || selectedCat.status === "missing"}
                  className={`glass-active flex items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-50 transition hover:brightness-110 disabled:opacity-40`}
                >
                  {isRunning && isCategoryRunning(selectedCat) ? (
                    <LoadingSpinner className="h-3 w-3 text-slate-50" />
                  ) : (
                    <IconPlay className="h-3 w-3" />
                  )}
                  {isRunning && isCategoryRunning(selectedCat) ? "Läuft..." : "Ausführen"}
                </button>
              </div>
            </div>

            {/* Mode Content area */}
            {/* Mode Content area */}
            {viewMode === "preview" ? (
              selectedCat.id === "db" ? (
                /* Dynamic Staging vs Live DB Schema Drifts View */
                <div className="space-y-4 pt-1">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Ermittelte Schema-Drifts ({dbDrifts.length})
                  </div>

                  {dbDrifts.length > 0 ? (
                    <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                      {dbDrifts.map((drift, idx) => {
                        const isExpanded = expandedDriftIndex === idx;
                        const isCritical = drift.risk === "Wichtig" || drift.risk === "Mittel";
                        return (
                          <div
                            key={idx}
                            className={`rounded-xl border transition-all duration-150 ${
                              isExpanded 
                                ? "border-lilac/30 bg-white/[0.02]" 
                                : "border-white/[0.03] bg-white/[0.01] hover:bg-white/[0.02]"
                            }`}
                          >
                            {/* Row Header */}
                            <div
                              onClick={() => setExpandedDriftIndex(isExpanded ? null : idx)}
                              className="flex items-center justify-between p-3.5 cursor-pointer select-none"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                                  drift.bereich === "Policy" 
                                    ? "bg-purple-400/10 text-purple-300 border border-purple-400/20" 
                                    : "bg-blue-400/10 text-blue-300 border border-blue-400/20"
                                }`}>
                                  {drift.bereich}
                                </span>
                                <span className="text-xs font-semibold text-slate-200 truncate font-mono">
                                  {drift.objekt}
                                </span>
                              </div>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                                isCritical 
                                  ? "bg-red-400/10 text-red-300 border border-red-400/20" 
                                  : "bg-emerald-400/10 text-emerald-300 border border-emerald-400/20"
                              }`}>
                                {drift.risk}
                              </span>
                            </div>

                            {/* Collapsible Details */}
                            {isExpanded && (
                              <div className="px-3.5 pb-3.5 pt-1 border-t border-white/5 space-y-2.5 text-xs text-slate-300">
                                <div className="grid grid-cols-2 gap-3 pt-2">
                                  <div className="p-2.5 rounded-lg bg-slate-950/40 border border-white/5">
                                    <div className="text-[10px] uppercase font-semibold text-slate-500">Staging</div>
                                    <div className="font-mono mt-1 text-slate-200 break-words">{drift.staging}</div>
                                  </div>
                                  <div className="p-2.5 rounded-lg bg-slate-950/40 border border-white/5">
                                    <div className="text-[10px] uppercase font-semibold text-slate-500">Live (Produktion)</div>
                                    <div className="font-mono mt-1 text-red-300 break-words">{drift.live}</div>
                                  </div>
                                </div>
                                {drift.fix && drift.fix !== "None (naming only)" && (
                                  <div className="p-2.5 rounded-lg bg-teal/5 border border-teal/15">
                                    <div className="text-[10px] uppercase font-semibold text-teal-soft">Empfohlener Fix</div>
                                    <div className="font-mono mt-1 text-slate-100 break-all select-all">{drift.fix}</div>
                                  </div>
                                )}
                                <div className="text-[10px] text-slate-500 font-mono break-all">
                                  Evidence: {drift.evidence}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-10 space-y-2">
                      <div className="h-10 w-10 rounded-full bg-emerald-400/10 text-emerald-300 flex items-center justify-center mx-auto">
                        <IconCheck className="h-5 w-5" />
                      </div>
                      <div className="text-xs font-semibold text-slate-200">Keine Schema-Drifts gefunden</div>
                      <p className="text-[10px] text-slate-500 max-w-xs mx-auto">
                        Das Staging- und Live-Datenbankschema stimmen vollständig überein.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                /* Graphical simple checklist view */
                <div className="space-y-4 pt-1">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Spezifikations-Dateien ({getCatTests(selectedCat).length})
                  </div>

                  <div className="space-y-2">
                    {getCatTests(selectedCat).map((test, idx) => {
                      const isTestRunning = test.duration === "läuft...";
                      return (
                        <div
                          key={idx}
                          className={`flex items-center justify-between p-3 rounded-xl border transition ${
                            isTestRunning 
                              ? "border-amber-400/20 bg-amber-400/[0.015]" 
                              : "border-white/[0.03] bg-white/[0.01]"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {isTestRunning ? (
                              <div className="h-5 w-5 rounded-md bg-amber-400/10 border border-amber-400/20 text-amber-300 flex items-center justify-center">
                                <LoadingSpinner className="h-2.5 w-2.5 text-amber-300" />
                              </div>
                            ) : test.status === "passed" ? (
                              <div className="h-5 w-5 rounded-md bg-emerald-400/10 border border-emerald-400/20 text-emerald-300 flex items-center justify-center">
                                <IconCheck className="h-3 w-3" />
                              </div>
                            ) : test.status === "failed" ? (
                              <div className="h-5 w-5 rounded-md bg-red-400/10 border border-red-400/20 text-red-300 flex items-center justify-center">
                                <IconAlert className="h-3 w-3" />
                              </div>
                            ) : (
                              <div className="h-5 w-5 rounded-md bg-white/5 border border-white/10 text-slate-500 flex items-center justify-center">
                                <IconCircle className="h-3 w-3" />
                              </div>
                            )}
                            <span className={`text-xs font-mono truncate ${
                              isTestRunning 
                                ? "text-amber-200 font-semibold" 
                                : test.status === 'failed' 
                                ? 'text-red-300' 
                                : 'text-slate-300'
                            }`}>
                              {test.name}
                            </span>
                          </div>
                          <span className={`text-[10px] font-mono ${
                            isTestRunning 
                              ? "text-amber-300 animate-pulse font-semibold" 
                              : "text-slate-500"
                          }`}>
                            {test.status === "pending" && !isTestRunning ? "setup" : test.duration}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* ADHS-Friendly failure summary card */}
                  {selectedCat.id === "e2e" && testStatus === "failed" && !isCategoryRunning(selectedCat) && (
                    <div className="p-4 rounded-xl bg-red-400/5 border border-red-400/10 space-y-2">
                      <div className="text-xs font-bold text-red-300 flex items-center gap-1.5">
                        <IconAlert className="h-3.5 w-3.5" />
                        Qualitätsfehler in Bezahlabwicklung
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        Die Simulation der Kasse (payment_gateway.spec.ts) hat abgebrochen. 
                        Das Lade-Element <b>.checkout-success-message</b> wurde nicht rechtzeitig im Browser geladen. 
                        Es liegt wahrscheinlich eine API-Verzögerung vor.
                      </p>
                    </div>
                  )}
                </div>
              )
            ) : (
              /* Terminal dark CLI log code stream */
              <div className="space-y-2 pt-1 flex-1 flex flex-col min-h-[220px]">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Terminal-Prozess Log
                </div>
                <div className="flex-1 rounded-2xl bg-slate-950/90 border border-white/5 p-3.5 font-mono text-[11px] leading-relaxed text-slate-300 overflow-y-auto max-h-[260px]">
                  {terminalOutput.length > 0 ? (
                    terminalOutput.map((line, i) => (
                      <div key={i} className="whitespace-pre-wrap break-words">
                        {line.startsWith(">") || line.startsWith("⚡") ? (
                          <span className="text-lilac-soft">{line}</span>
                        ) : line.includes("✓") || line.includes("passed") ? (
                          <span className="text-emerald-300">{line}</span>
                        ) : line.includes("❌") || line.includes("failed") || line.includes("error") ? (
                          <span className="text-rose-300">{line}</span>
                        ) : (
                          <span>{line}</span>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="text-slate-600 text-center py-10">
                      Keine aktuellen Protokolle vorhanden.<br />
                      Klicken Sie oben rechts auf "Ausführen", um den Testlauf zu starten.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer: Status + Send to AI */}
          <div className="border-t border-white/5 pt-3 mt-4 space-y-2">
            <div className="flex items-center justify-between text-[10px] text-slate-500">
              <span>Letzter Check: {lastCheck} · Status: {testStatus.toUpperCase()}</span>
            </div>
            {/* Send to Workshop / Claude AI */}
            <button
              onClick={async () => {
                try {
                  const res = await fetch(`${backendUrl}/__toolkit/tests/report`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      suite: selectedCat.suiteKey,
                      output: terminalOutput,
                      status: testStatus,
                    }),
                  });
                  if (res.ok) {
                    const data = await res.json();
                    setTerminalOutput(prev => [...prev, '', `📋 Report gespeichert: ${data.path}`]);
                    setViewMode('terminal');
                  }
                } catch (err) {
                  console.error('Report save failed:', err);
                }
              }}
              disabled={terminalOutput.length === 0}
              className="w-full glass-active rounded-xl py-2 text-xs font-semibold text-lilac-soft transition hover:brightness-110 disabled:opacity-30 flex items-center justify-center gap-1.5"
            >
              <IconSend className="h-3 w-3" />
              An Claude/KI senden → _AUDIT/TEST_REPORTS/
            </button>
          </div>

        </section>
      </div>

    </div>
  );
}
