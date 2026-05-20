"use client";

const STEPS = ["Paste JD", "Blueprint", "Approve", "Score CVs"] as const;

export function Stepper({ current }: { current: number }) {
  return (
    <ol className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const active = n === current;
        const done = n < current;
        return (
          <li key={label} className="flex items-center gap-1 sm:gap-2">
            {i > 0 && <span className="text-zinc-300 hidden sm:inline">—</span>}
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-semibold transition-colors ${
                active
                  ? "bg-amber-500 text-white"
                  : done
                    ? "bg-emerald-500 text-white"
                    : "bg-zinc-100 text-zinc-500"
              }`}
            >
              {done ? "✓" : n}
            </span>
            <span
              className={`hidden md:inline ${active ? "font-semibold text-zinc-900" : "text-zinc-500"}`}
            >
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
