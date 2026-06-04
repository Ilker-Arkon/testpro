import { useEffect, useRef, useState, type FormEvent } from "react";
import { IconTerminal, IconApi, IconLink, IconCopy, IconCheck, IconPlay } from "./Icons";

type Mode = "cli" | "api";

type LineKind = "in" | "out" | "ok" | "err" | "info" | "dim" | "blank" | "clear";

type Line = {
  kind: LineKind;
  text: string;
};

const CLI_HELP = `Verfügbare Befehle:
  help              Diese Hilfe anzeigen
  status            System-Health kompakt ausgeben
  tests             Aktive Test-Kategorien auflisten
  run <name>        Eine Kategorie real ausführen (z.B. "run unit", "run smoke", "run all")
  connect <host>    Backend-Verbindung prüfen
  clear             Terminal leeren
  whoami            Aktuellen User anzeigen`;

const API_PRESETS = [
  { label: "Health (Vite)", method: "GET", path: "/__toolkit/tests/status" },
  { label: "Workshop Files", method: "GET", path: "/__workshop/list" },
  { label: "Trigger Smoke Tests", method: "POST", path: "/__toolkit/tests/run", body: '{"suite": "smoke"}' },
];

export default function Terminal() {
  const [mode, setMode] = useState<Mode>("cli");
  const [lines, setLines] = useState<Line[]>([
    { kind: "dim", text: "Quality Cockpit · v0.5.1 · connected to localhost:5173" },
    { kind: "dim", text: 'Tippe "help" um zu starten.' },
    { kind: "blank", text: "" },
  ]);
  const [input, setInput] = useState("");
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [history, setHistory] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // CLI runner state
  const [runningSuite, setRunningSuite] = useState<string | null>(null);

  // API state
  const [method, setMethod] = useState<"GET" | "POST" | "PUT" | "DELETE">("GET");
  const [path, setPath] = useState("/__toolkit/tests/status");
  const [apiBody, setApiBody] = useState(JSON.stringify({ suite: "smoke" }, null, 2));
  const [apiOutput, setApiOutput] = useState<Line[]>([]);
  const [apiSending, setApiSending] = useState(false);
  const [apiResponseStatus, setApiResponseStatus] = useState("200 OK");
  const [apiResponseTime, setApiResponseTime] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines, mode, apiOutput]);

  // Polling for CLI test runs
  useEffect(() => {
    if (!runningSuite) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch("http://localhost:5173/__toolkit/tests/status");
        if (res.ok) {
          const data = await res.json();
          
          // Map backend string array to Line array
          const newLines: Line[] = (data.output || []).map((lineStr: string) => {
            let kind: LineKind = "out";
            if (lineStr.includes("✓") || lineStr.includes("passed") || lineStr.includes("PASS")) {
                kind = "ok";
            } else if (lineStr.includes("❌") || lineStr.includes("🛑") || lineStr.includes("failed") || lineStr.includes("FAIL") || lineStr.includes("error")) {
                kind = "err";
            } else if (lineStr.startsWith("⚡") || lineStr.startsWith(">") || lineStr.startsWith("[TEST-RUNNER]")) {
                kind = "info";
            } else if (lineStr.startsWith("#")) {
                kind = "dim";
            }
            return { kind, text: lineStr };
          });

          setLines(prev => {
            // Keep history input lines, append output stream
            const inputLines = prev.filter(l => l.kind === "in" || (l.kind === "info" && l.text.startsWith("→")));
            return [...inputLines, ...newLines];
          });

          if (!data.isRunning) {
            setRunningSuite(null);
            clearInterval(interval);
            setLines(prev => [
              ...prev,
              { kind: "blank", text: "" },
              { kind: "ok", text: `✔  Testlauf beendet. Status: ${data.status.toUpperCase()}` }
            ]);
          }
        }
      } catch (err) {
        console.error("CLI status poll error:", err);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [runningSuite]);

  const handleCliCommand = async (inputStr: string) => {
    const trimmed = inputStr.trim();
    if (!trimmed) return;

    setLines(prev => [...prev, { kind: "in", text: inputStr }]);

    const [cmd, ...args] = trimmed.split(/\s+/);
    const arg = args.join(" ");

    switch (cmd.toLowerCase()) {
      case "help":
        setLines(prev => [...prev, { kind: "dim", text: CLI_HELP }]);
        break;
      case "clear":
        setLines([{ kind: "dim", text: "Quality Cockpit · cleared" }]);
        break;
      case "status":
        setLines(prev => [...prev, { kind: "info", text: "Frage Live-Status ab..." }]);
        try {
          const res = await fetch("http://localhost:5173/__toolkit/tests/status");
          if (res.ok) {
            const data = await res.json();
            setLines(prev => [
              ...prev,
              { kind: "ok", text: `●  Runner Status:  ${data.status.toUpperCase()}` },
              { kind: "out", text: `   Aktiver Prozess: ${data.isRunning ? "LÄUFT" : "IDLE"}` },
              { kind: "out", text: `   Zeilen im Log:   ${data.output?.length || 0}` }
            ]);
          } else {
            setLines(prev => [...prev, { kind: "err", text: "✖  Server antwortete mit Fehler." }]);
          }
        } catch {
          setLines(prev => [...prev, { kind: "err", text: "✖  Verbindung zu localhost:5173 fehlgeschlagen." }]);
        }
        break;
      case "tests":
        setLines(prev => [
          ...prev,
          { kind: "ok", text: "●  Unit-Tests           26 passed" },
          { kind: "ok", text: "●  E2E-Tests               155 passed" },
          { kind: "ok", text: "●  AI-Tests               10 passed" },
          { kind: "ok", text: "●  SQL-Guards              Aktiv" },
          { kind: "ok", text: "●  DB-Audits               Aktiv" },
          { kind: "out", text: "○  Visual Regression      –" },
          { kind: "out", text: "○  Accessibility           –" },
          { kind: "out", text: "○  DB-RLS Tests            –" },
          { kind: "out", text: "○  Coverage                –" },
        ]);
        break;
      case "whoami":
        setLines(prev => [
          ...prev,
          { kind: "out", text: "marit · Level 5 · Quality Hunter" },
          { kind: "out", text: "Workspace: dev-co  ·  1200 / 1500 XP" },
        ]);
        break;
      case "run":
        if (!arg) {
          setLines(prev => [...prev, { kind: "err", text: "✖  Bitte einen Test-Namen angeben (unit, smoke, all)." }]);
          break;
        }

        let suite = arg.toLowerCase();
        if (suite === "e2e") suite = "smoke"; // map e2e to smoke tests

        if (!["unit", "smoke", "all"].includes(suite)) {
          setLines(prev => [...prev, { kind: "err", text: `✖  Ungültige Suite: "${arg}". Erlaubt: unit, smoke, all.` }]);
          break;
        }

        setLines(prev => [...prev, { kind: "info", text: `→  Starte Test-Suite: npm run test:${suite} ...` }]);
        
        try {
          const res = await fetch("http://localhost:5173/__toolkit/tests/run", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ suite })
          });

          if (res.ok) {
            setRunningSuite(suite);
          } else {
            const data = await res.json();
            setLines(prev => [...prev, { kind: "err", text: `✖  Start fehlgeschlagen: ${data.error || "Serverfehler"}` }]);
          }
        } catch {
          setLines(prev => [...prev, { kind: "err", text: "✖  Verbindung zu localhost:5173 fehlgeschlagen." }]);
        }
        break;
      case "connect":
        setLines(prev => [...prev, { kind: "info", text: `→  Prüfe Verbindung zu ${arg || "localhost:5173"} …` }]);
        try {
          const res = await fetch(`http://${arg || "localhost:5173"}/__toolkit/tests/status`);
          if (res.ok) {
            setLines(prev => [...prev, { kind: "ok", text: `✔  Erfolgreich verbunden! Code: 200 OK` }]);
          } else {
            setLines(prev => [...prev, { kind: "err", text: "✖  Server erreichbar, gab aber Fehler zurück." }]);
          }
        } catch {
          setLines(prev => [...prev, { kind: "err", text: `✖  Verbindung zu ${arg || "localhost:5173"} fehlgeschlagen.` }]);
        }
        break;
      default:
        setLines(prev => [
          ...prev,
          { kind: "err", text: `✖  Unbekannter Befehl: ${cmd}. Versuche "help".` }
        ]);
        break;
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const value = input;
    setInput("");
    setHistory((h) => [...h, value]);
    setHistoryIdx(-1);
    handleCliCommand(value);
  };

  const handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length === 0) return;
      const next = historyIdx < 0 ? history.length - 1 : Math.max(0, historyIdx - 1);
      setHistoryIdx(next);
      setInput(history[next]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIdx < 0) return;
      const next = historyIdx + 1;
      if (next >= history.length) {
        setHistoryIdx(-1);
        setInput("");
      } else {
        setHistoryIdx(next);
        setInput(history[next]);
      }
    }
  };

  const sendApi = async () => {
    if (apiSending) return;
    setApiSending(true);
    const start = performance.now();

    setApiOutput(p => [
      ...p,
      { kind: "blank", text: "" },
      { kind: "in", text: `${method} http://localhost:5173${path}` },
      { kind: "info", text: "→  Sende Request …" }
    ]);

    try {
      const fetchOpts: RequestInit = {
        method,
        headers: { "Content-Type": "application/json" }
      };

      if (method !== "GET") {
        fetchOpts.body = apiBody;
      }

      const res = await fetch(`http://localhost:5173${path}`, fetchOpts);
      const timeMs = Math.round(performance.now() - start);
      setApiResponseTime(`${timeMs}ms`);
      setApiResponseStatus(`${res.status} ${res.statusText}`);

      const text = await res.text();
      let formattedBody = text;
      try {
        formattedBody = JSON.stringify(JSON.parse(text), null, 2);
      } catch {
        // Not JSON
      }

      setApiOutput(p => [
        ...p,
        { kind: res.ok ? "ok" : "err", text: `✔  ${res.status} ${res.statusText} · ${timeMs}ms` },
        { kind: "dim", text: formattedBody }
      ]);
    } catch (err: any) {
      setApiResponseStatus("Error");
      setApiResponseTime(`${Math.round(performance.now() - start)}ms`);
      setApiOutput(p => [
        ...p,
        { kind: "err", text: `✖  Fetch fehlgeschlagen: ${err.message}` }
      ]);
    } finally {
      setApiSending(false);
    }
  };

  const copyCurl = () => {
    const bodyPart = method === "GET" ? "" : ` \\\n  -d '${apiBody}'`;
    const text = `curl -X ${method} http://localhost:5173${path} \\\n  -H "Content-Type: application/json"${bodyPart}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <section className="glass relative overflow-hidden rounded-3xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-3">
          {/* Mode tabs */}
          <div className="glass-subtle flex items-center rounded-xl p-0.5">
            <ModeTab
              active={mode === "cli"}
              onClick={() => setMode("cli")}
              icon={<IconTerminal className="h-3.5 w-3.5" />}
              label="CLI"
            />
            <ModeTab
              active={mode === "api"}
              onClick={() => setMode("api")}
              icon={<IconApi className="h-3.5 w-3.5" />}
              label="API"
            />
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 pulse-dot-green" />
            <span className="text-[11px] font-mono text-slate-400">
              localhost:5173 (Bridge API)
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1.5 rounded-lg border border-white/5 bg-white/[0.02] px-2 py-1 sm:flex">
            <IconLink className="h-3 w-3 text-slate-500" />
            <span className="text-[10px] font-mono text-slate-400">
              CORS-Allowed
            </span>
          </div>
          <button
            onClick={copyCurl}
            className="glass-subtle flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:text-slate-50"
          >
            {copied ? (
              <IconCheck className="h-3 w-3 text-teal-soft" />
            ) : (
              <IconCopy className="h-3 w-3" />
            )}
            {copied ? "Kopiert" : "cURL"}
          </button>
        </div>
      </div>

      {/* Body */}
      {mode === "cli" ? (
        <div className="flex flex-col h-[360px]">
          <div
            ref={scrollRef}
            onClick={() => inputRef.current?.focus()}
            className="flex-1 cursor-text overflow-y-auto px-4 py-3 sm:px-5 font-mono text-[12.5px] leading-relaxed"
          >
            {lines.map((l, i) => (
              <LineView key={i} line={l} />
            ))}

            {/* Input row */}
            <form
              onSubmit={handleSubmit}
              className="mt-1 flex items-center gap-2 text-slate-200"
            >
              <span className="text-teal-soft">marit@cockpit</span>
              <span className="text-slate-500">:</span>
              <span className="text-lilac-soft">~/quality</span>
              <span className="text-slate-500">$</span>
              <div className="relative flex-1">
                <input
                  ref={inputRef}
                  value={input}
                  disabled={runningSuite !== null}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKey}
                  spellCheck={false}
                  autoComplete="off"
                  className="w-full bg-transparent text-slate-100 placeholder:text-slate-600 focus:outline-none disabled:opacity-55"
                  placeholder={runningSuite ? "Test läuft, bitte warten..." : 'Tippe "help" …'}
                />
                {!input && !runningSuite && (
                  <span className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-teal-soft caret" />
                )}
              </div>
            </form>
          </div>

          {/* Quick action bar */}
          <div className="flex flex-wrap items-center gap-1.5 border-t border-white/5 px-4 py-2.5 sm:px-5">
            <span className="mr-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Schnell:
            </span>
            {["help", "status", "tests", "run unit", "run smoke", "run all"].map(
              (cmd) => (
                <button
                  key={cmd}
                  disabled={runningSuite !== null}
                  onClick={() => {
                    setInput(cmd);
                    inputRef.current?.focus();
                  }}
                  className="rounded-md border border-white/5 bg-white/[0.02] px-2 py-0.5 font-mono text-[11px] text-slate-300 transition hover:border-lilac/30 hover:text-slate-50 disabled:opacity-50"
                >
                  {cmd}
                </button>
              )
            )}
          </div>
        </div>
      ) : (
        <div className="grid h-[360px] grid-cols-1 md:grid-cols-5">
          {/* Request builder */}
          <div className="border-b border-white/5 p-4 md:col-span-2 md:border-b-0 md:border-r flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                Request API
              </div>

              <div className="mb-2 flex items-center gap-2">
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value as typeof method)}
                  className="rounded-lg border border-white/10 bg-slate-900/60 px-2 py-1.5 font-mono text-[12px] text-slate-100 focus:outline-none"
                >
                  {["GET", "POST", "PUT", "DELETE"].map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
                <input
                  value={path}
                  onChange={(e) => setPath(e.target.value)}
                  className="flex-1 rounded-lg border border-white/10 bg-slate-900/60 px-2.5 py-1.5 font-mono text-[12px] text-slate-100 focus:outline-none"
                />
              </div>

              <div className="mb-3">
                <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Presets
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {API_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      onClick={() => {
                        setMethod(p.method as typeof method);
                        setPath(p.path);
                        if (p.body) setApiBody(p.body);
                      }}
                      className="rounded-md border border-white/5 bg-white/[0.02] px-2 py-1 text-[11px] text-slate-300 transition hover:border-lilac/30 hover:text-slate-50"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {method !== "GET" && (
                <div className="mb-2">
                  <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Body · JSON
                  </div>
                  <textarea
                    value={apiBody}
                    onChange={(e) => setApiBody(e.target.value)}
                    className="w-full h-[100px] rounded-lg border border-white/10 bg-slate-900/60 p-2.5 font-mono text-[11px] text-slate-300 focus:outline-none focus:ring-1 focus:ring-lilac/40"
                  />
                </div>
              )}
            </div>

            <button
              onClick={sendApi}
              disabled={apiSending}
              className="glass-active flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-[12px] font-semibold text-slate-50 transition hover:brightness-110 disabled:opacity-60"
            >
              <IconPlay className="h-3.5 w-3.5" />
              {apiSending ? "Sende..." : "Send Request"}
            </button>
          </div>

          {/* Response viewer */}
          <div className="md:col-span-3 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between border-b border-white/5 px-4 py-2.5">
              <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                Response
              </div>
              <div className="flex items-center gap-2 text-[10px] font-mono">
                <span
                  className={`rounded-md px-1.5 py-0.5 ${
                    apiSending
                      ? "bg-lilac/15 text-lilac-soft"
                      : apiResponseStatus.startsWith("200")
                      ? "bg-emerald-400/10 text-emerald-300"
                      : "bg-red-400/10 text-red-300"
                  }`}
                >
                  {apiSending ? "PENDING" : apiResponseStatus}
                </span>
                {apiResponseTime && <span className="text-slate-500">{apiResponseTime}</span>}
              </div>
            </div>
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto px-4 py-3 font-mono text-[12px] leading-relaxed max-h-[318px]"
            >
              {apiOutput.map((l, i) => (
                <LineView key={i} line={l} />
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function ModeTab({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all ${
        active
          ? "bg-gradient-to-br from-lilac/25 to-teal/15 text-slate-50 shadow-inner"
          : "text-slate-400 hover:text-slate-200"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function LineView({ line }: { line: Line }) {
  if (line.kind === "blank") return <div className="h-2" />;
  if (line.kind === "clear") return null;

  const styles: Record<LineKind, string> = {
    in: "text-slate-100",
    out: "text-slate-300",
    ok: "text-emerald-300",
    err: "text-rose-300",
    info: "text-lilac-soft",
    dim: "text-slate-500",
    blank: "",
    clear: "",
  };

  return (
    <div className="whitespace-pre-wrap break-words">
      {line.kind === "in" && (
        <span className="mr-1.5 text-teal-soft">$</span>
      )}
      <span className={styles[line.kind]}>{line.text}</span>
    </div>
  );
}
