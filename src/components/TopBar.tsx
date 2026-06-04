import { IconSearch, IconBell, IconChevron, IconShield } from "./Icons";

type Props = {
  title: string;
  subtitle: string;
};

export default function TopBar({ title, subtitle }: Props) {
  return (
    <header className="flex flex-col gap-5 px-6 pt-6 pb-2 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:pt-7">
      <div>
        <div className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
          <IconShield className="h-3.5 w-3.5 text-teal-soft" />
          <span>Workspace · dev-co</span>
          <IconChevron className="h-3 w-3 -rotate-90 text-slate-600" />
          <span className="text-slate-300">{title}</span>
        </div>
        <h1 className="text-[26px] font-semibold tracking-tight text-slate-50">
          {title}
        </h1>
        <p className="mt-0.5 text-sm text-slate-400">{subtitle}</p>
      </div>

      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="glass-subtle hidden items-center gap-2 rounded-xl px-3 py-2 md:flex">
          <IconSearch className="h-4 w-4 text-slate-500" />
          <input
            placeholder="Suche …  ⌘K"
            className="w-44 bg-transparent text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none"
          />
          <kbd className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
            K
          </kbd>
        </div>

        {/* Bell */}
        <button className="glass-subtle relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-300 transition hover:text-slate-50">
          <IconBell className="h-[18px] w-[18px]" />
          <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-lilac" />
        </button>

        {/* Connect button */}
        <button className="glass-active flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-50 transition hover:brightness-110">
          <span className="h-1.5 w-1.5 rounded-full bg-teal pulse-dot-green" />
          Live verbunden
        </button>
      </div>
    </header>
  );
}
