import { IconFlame, IconStar, IconZap, IconShield, IconSparkle } from "./Icons";

export default function ProfilePanel() {
  return (
    <aside className="space-y-4">
      {/* Profile card */}
      <div className="glass relative overflow-hidden rounded-3xl p-5">
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-lilac/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-teal/15 blur-3xl" />

        <div className="relative">
          {/* Avatar + name */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-lilac via-fuchsia-400 to-teal-deep p-[2px]">
                <div className="flex h-full w-full items-center justify-center rounded-[14px] bg-slate-925 text-sm font-bold text-slate-50">
                  MK
                </div>
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-slate-925 bg-emerald-400" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-slate-50">
                Marit Kessler
              </div>
              <div className="text-[11px] text-slate-500">
                @marit · Senior Engineer
              </div>
            </div>
          </div>

          {/* Level + XP */}
          <div className="mt-5">
            <div className="mb-1.5 flex items-baseline justify-between">
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-gradient-to-br from-lilac to-teal-deep px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-950">
                  Level 5
                </span>
                <span className="text-[11px] text-slate-500">Quality Hunter</span>
              </div>
              <div className="text-[11px] font-mono text-slate-400">
                1200 / 1500
              </div>
            </div>

            <div className="relative h-2.5 overflow-hidden rounded-full bg-white/5">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-lilac via-lilac to-teal-deep"
                style={{ width: "80%" }}
              />
              <div className="absolute inset-y-0 left-0 w-1/2 xp-shimmer rounded-full" />
            </div>
            <div className="mt-1.5 flex justify-between text-[10px] text-slate-500">
              <span>300 XP bis Level 6</span>
              <span>80%</span>
            </div>
          </div>

          {/* Streak */}
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <StreakCard
              icon={<IconFlame className="h-3.5 w-3.5" />}
              value="12"
              label="Tage Streak"
              tone="from-orange-400/20 to-transparent"
              text="text-orange-300"
            />
            <StreakCard
              icon={<IconStar className="h-3.5 w-3.5" />}
              value="47"
              label="Badges"
              tone="from-amber-300/20 to-transparent"
              text="text-amber-200"
            />
          </div>
        </div>
      </div>

      {/* Weekly activity */}
      <div className="glass rounded-3xl p-5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
              Diese Woche
            </div>
            <div className="text-sm font-semibold text-slate-100">
              Aktivität
            </div>
          </div>
          <div className="rounded-lg bg-teal/10 px-2 py-0.5 text-[11px] font-semibold text-teal-soft">
            +18%
          </div>
        </div>

        <div className="flex items-end justify-between gap-1.5 h-20">
          {[
            { d: "M", h: 35 },
            { d: "D", h: 60 },
            { d: "M", h: 48 },
            { d: "D", h: 78 },
            { d: "F", h: 92, today: true },
            { d: "S", h: 30 },
            { d: "S", h: 0 },
          ].map((b, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
              <div
                className={`w-full rounded-md ${
                  b.today
                    ? "bg-gradient-to-t from-lilac to-teal-deep"
                    : b.h > 0
                    ? "bg-white/10"
                    : "bg-white/[0.04]"
                }`}
                style={{ height: `${Math.max(b.h, 6)}%` }}
              />
              <span
                className={`text-[9px] font-medium ${
                  b.today ? "text-lilac-soft" : "text-slate-500"
                }`}
              >
                {b.d}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Today's focus */}
      <div className="glass rounded-3xl p-5">
        <div className="mb-3 flex items-center gap-2">
          <IconSparkle className="h-3.5 w-3.5 text-lilac-soft" />
          <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            Heute im Fokus
          </div>
        </div>
        <div className="space-y-2">
          {[
            { t: "E2E: Checkout Flow", d: "12 min", icon: <IconZap className="h-3.5 w-3.5" />, done: true },
            { t: "DB-Audit: users table", d: "läuft …", icon: <IconShield className="h-3.5 w-3.5" />, live: true },
            { t: "Visual Regression", d: "queued", icon: <IconStar className="h-3.5 w-3.5" /> },
          ].map((task, i) => (
            <div
              key={i}
              className="flex items-center gap-3 rounded-xl border border-white/[0.04] bg-white/[0.015] px-3 py-2.5"
            >
              <div
                className={`flex h-6 w-6 items-center justify-center rounded-md ${
                  task.done
                    ? "bg-teal/15 text-teal-soft"
                    : task.live
                    ? "bg-lilac/15 text-lilac-soft"
                    : "bg-white/5 text-slate-500"
                }`}
              >
                {task.icon}
              </div>
              <div className="min-w-0 flex-1">
                <div
                  className={`truncate text-[13px] font-medium ${
                    task.done
                      ? "text-slate-500 line-through decoration-slate-600"
                      : "text-slate-200"
                  }`}
                >
                  {task.t}
                </div>
              </div>
              <div
                className={`text-[10px] font-mono ${
                  task.live ? "text-lilac-soft" : "text-slate-500"
                }`}
              >
                {task.d}
              </div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}

function StreakCard({
  icon,
  value,
  label,
  tone,
  text,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
  tone: string;
  text: string;
}) {
  return (
    <div className={`relative overflow-hidden rounded-xl bg-gradient-to-br ${tone} p-3`}>
      <div className={`flex items-center gap-1.5 ${text}`}>
        {icon}
        <span className="text-base font-semibold tracking-tight">{value}</span>
      </div>
      <div className="mt-0.5 text-[10px] font-medium text-slate-400">{label}</div>
    </div>
  );
}
