"use client";

import { useEffect, useState } from "react";
import type { ScoreResult } from "@/lib/types";

const BAND_STYLES: Record<string, string> = {
  "Strong Fit": "bg-emerald-100 text-emerald-800 border-emerald-200",
  "Good Fit": "bg-blue-100 text-blue-800 border-blue-200",
  "Moderate Fit": "bg-amber-100 text-amber-800 border-amber-200",
  "Weak Fit": "bg-orange-100 text-orange-800 border-orange-200",
  "Not a Fit": "bg-red-100 text-red-800 border-red-200",
};

function formatDim(key: string) {
  return key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function AnimatedScore({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const duration = 500;
    let frame: number;
    function tick(now: number) {
      const t = Math.min(1, (now - start) / duration);
      setDisplay(Math.round(value * t));
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <span className="text-5xl font-bold tabular-nums text-zinc-900">{display}</span>;
}

export function ScoreCard({ result }: { result: ScoreResult }) {
  const [expanded, setExpanded] = useState(false);
  const bandClass = BAND_STYLES[result.band] ?? "bg-zinc-100 text-zinc-800 border-zinc-200";

  if (result.status === "pending") {
    return (
      <div className="animate-pulse rounded-xl border border-zinc-100 bg-white p-5 shadow-sm">
        <p className="text-sm font-medium text-zinc-700">{result.fileName}</p>
        <p className="mt-2 text-xs text-zinc-500">Scoring {result.fileName}…</p>
        <div className="mt-4 h-2 rounded-full bg-zinc-100" />
      </div>
    );
  }

  if (result.status === "error") {
    return (
      <div className="rounded-xl border border-red-100 bg-red-50 p-5">
        <p className="font-medium text-red-800">{result.fileName}</p>
        <p className="mt-1 text-sm text-red-600">{result.error}</p>
      </div>
    );
  }

  const dims = Object.entries(result.dimensions ?? {});

  return (
    <article className="rounded-xl border border-zinc-100 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-zinc-900">{result.candidateName}</p>
          <p className="text-xs text-zinc-500">{result.fileName}</p>
        </div>
        <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${bandClass}`}>
          {result.band}
        </span>
      </div>

      <div className="mt-4 flex items-end gap-2">
        <AnimatedScore value={result.fitScore} />
        <span className="mb-2 text-sm text-zinc-500">/ 100</span>
      </div>

      <div className="mt-4 space-y-2">
        {dims.map(([key, dim]) => (
          <div key={key}>
            <div className="mb-0.5 flex justify-between text-xs text-zinc-600">
              <span>{formatDim(key)}</span>
              <span>{dim.value}/10</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-zinc-100">
              <div
                className="h-full rounded-full bg-amber-400 transition-all duration-500"
                style={{ width: `${Math.min(100, dim.value * 10)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {result.explanation?.one_line_summary ? (
        <p className="mt-4 animate-in fade-in text-sm leading-relaxed text-zinc-700 duration-500">
          {result.explanation.one_line_summary}
        </p>
      ) : result.status === "scored" ? (
        <p className="mt-4 text-xs text-zinc-400 animate-pulse">Loading insight…</p>
      ) : null}

      {result.explanation && (
        <>
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="mt-3 text-xs font-medium text-amber-600"
          >
            {expanded ? "Hide details" : "Show strengths & gaps"}
          </button>
          {expanded && (
            <div className="mt-3 animate-in fade-in space-y-2 border-t border-zinc-100 pt-3 text-sm duration-300">
              {result.explanation.key_strengths.length > 0 && (
                <div>
                  <p className="font-medium text-emerald-700">Strengths</p>
                  <ul className="mt-1 list-inside list-disc text-zinc-600">
                    {result.explanation.key_strengths.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}
              {result.explanation.key_gaps.length > 0 && (
                <div>
                  <p className="font-medium text-amber-700">Gaps</p>
                  <ul className="mt-1 list-inside list-disc text-zinc-600">
                    {result.explanation.key_gaps.map((g) => (
                      <li key={g}>{g}</li>
                    ))}
                  </ul>
                </div>
              )}
              {result.explanation.v2_explanation && (
                <p className="whitespace-pre-wrap text-xs leading-relaxed text-zinc-500">
                  {result.explanation.v2_explanation}
                </p>
              )}
            </div>
          )}
        </>
      )}
    </article>
  );
}
