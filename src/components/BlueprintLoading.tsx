"use client";

import { useEffect, useState } from "react";

const STEPS = [
  "Reading job requirements",
  "Designing score dimensions",
  "Calibrating rubric weights",
  "Drafting ideal candidate profile",
] as const;

interface BlueprintLoadingProps {
  fileName?: string | null;
}

export function BlueprintLoading({ fileName }: BlueprintLoadingProps) {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveStep((s) => (s < STEPS.length - 1 ? s + 1 : s));
    }, 2200);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="overflow-hidden rounded-2xl border border-amber-100/80 bg-white shadow-lg shadow-amber-100/40">
      <div className="border-b border-amber-50 bg-gradient-to-r from-amber-50 via-white to-orange-50 px-6 py-8 text-center">
        <div className="relative mx-auto mb-5 flex h-14 w-14 items-center justify-center">
          <span className="absolute inset-0 animate-spin rounded-full border-[3px] border-amber-100 border-t-amber-500" />
          <span className="text-xl">⚡</span>
        </div>
        <h3 className="text-lg font-semibold text-zinc-900">Building your scoring blueprint</h3>
        <p className="mt-1 text-sm text-zinc-500">Usually ready in under 10 seconds</p>
        {fileName && (
          <p className="mt-3 inline-flex max-w-full items-center gap-2 rounded-full border border-amber-200/60 bg-white/80 px-3 py-1 text-xs text-zinc-600">
            <DocIcon className="h-3.5 w-3.5 shrink-0 text-amber-600" />
            <span className="truncate">{fileName}</span>
          </p>
        )}
      </div>

      <div className="space-y-4 px-6 py-6">
        <ol className="space-y-2">
          {STEPS.map((label, i) => {
            const done = i < activeStep;
            const active = i === activeStep;
            return (
              <li
                key={label}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                  active ? "bg-amber-50 text-zinc-900" : "text-zinc-500"
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                    done
                      ? "bg-emerald-500 text-white"
                      : active
                        ? "bg-amber-500 text-white"
                        : "bg-zinc-100 text-zinc-400"
                  }`}
                >
                  {done ? "✓" : i + 1}
                </span>
                <span className={active ? "font-medium" : ""}>{label}{active ? "…" : ""}</span>
              </li>
            );
          })}
        </ol>

        <div className="rounded-xl border border-zinc-100 bg-zinc-50/80 p-4">
          <p className="mb-3 text-xs font-medium uppercase tracking-wide text-zinc-400">
            Preview
          </p>
          <div className="space-y-3">
            {["Technical depth", "Experience fit", "Communication"].map((dim, i) => (
              <div key={dim} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-zinc-500">
                  <span>{dim}</span>
                  <span className="shimmer h-3 w-8 rounded bg-zinc-200" />
                </div>
                <div
                  className="h-2 overflow-hidden rounded-full bg-zinc-200/80"
                  style={{ animationDelay: `${i * 150}ms` }}
                >
                  <div
                    className="shimmer-bar h-full rounded-full bg-gradient-to-r from-amber-300 to-amber-500"
                    style={{ width: `${55 + i * 12}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function DocIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M14 2v6h6" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}
