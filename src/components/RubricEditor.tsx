"use client";

function formatDim(key: string) {
  return key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

interface RubricEditorProps {
  weights: Record<string, number>;
  descriptions: Record<string, string>;
  onChange: (weights: Record<string, number>) => void;
}

export function RubricEditor({ weights, descriptions, onChange }: RubricEditorProps) {
  const keys = Object.keys(weights);
  const total = keys.reduce((s, k) => s + (weights[k] ?? 0), 0);

  function setWeight(key: string, value: number) {
    onChange({ ...weights, [key]: Math.max(1, Math.min(100, value)) });
  }

  function autoBalance() {
    if (keys.length === 0) return;
    const each = Math.floor(100 / keys.length);
    const remainder = 100 - each * keys.length;
    const next: Record<string, number> = {};
    keys.forEach((k, i) => {
      next[k] = each + (i < remainder ? 1 : 0);
    });
    onChange(next);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-semibold text-zinc-900">Scoring dimensions</h3>
        <div className="flex items-center gap-3">
          <span
            className={`text-sm font-medium ${total === 100 ? "text-emerald-600" : "text-amber-600"}`}
          >
            Weights: {total}/100
          </span>
          <button
            type="button"
            onClick={autoBalance}
            className="rounded-lg border border-zinc-200 px-3 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
          >
            Auto-balance
          </button>
        </div>
      </div>

      <div className="grid gap-3">
        {keys.map((key) => {
          const w = weights[key] ?? 0;
          return (
            <div
              key={key}
              className="rounded-xl border border-zinc-100 bg-white p-4 shadow-sm transition hover:shadow-md"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium text-zinc-900">{formatDim(key)}</p>
                  {descriptions[key] && (
                    <p className="mt-1 text-xs text-zinc-500 line-clamp-2">{descriptions[key]}</p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={1}
                    max={100}
                    value={w}
                    onChange={(e) => setWeight(key, Number(e.target.value))}
                    className="w-32 accent-amber-500"
                  />
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={w}
                    onChange={(e) => setWeight(key, Number(e.target.value))}
                    className="w-14 rounded-lg border border-zinc-200 px-2 py-1 text-center text-sm"
                  />
                </div>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-100">
                <div
                  className="h-full rounded-full bg-amber-400 transition-all duration-300"
                  style={{ width: `${Math.min(100, w)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
