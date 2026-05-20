"use client";

const ACRONYM_LABELS: Record<string, string> = {
  api: "API",
  cicd: "CI/CD",
  qa: "QA",
  ui: "UI",
  ux: "UX",
  sql: "SQL",
  aws: "AWS",
  iac: "IaC",
  devops: "DevOps",
};

function formatDim(key: string) {
  return key
    .split("_")
    .filter(Boolean)
    .map((part) => ACRONYM_LABELS[part.toLowerCase()] ?? part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

interface RubricEditorProps {
  weights: Record<string, number>;
  descriptions: Record<string, string>;
  context?: string | null;
  roleTitle?: string | null;
  source?: "template" | "generated" | null;
  onChange: (weights: Record<string, number>) => void;
}

export function RubricEditor({
  weights,
  descriptions,
  context,
  roleTitle,
  source,
  onChange,
}: RubricEditorProps) {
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
      {(context || roleTitle) && (
        <div className="rounded-xl border border-amber-100 bg-gradient-to-br from-amber-50/80 to-white p-4">
          <div className="flex flex-wrap items-center gap-2">
            {roleTitle && <p className="font-semibold text-zinc-900">{roleTitle}</p>}
            {source && (
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700 ring-1 ring-amber-200">
                {source === "template" ? "Role library match" : "AI generated"}
              </span>
            )}
          </div>
          {context && <p className="mt-2 text-sm leading-relaxed text-zinc-600">{context}</p>}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold text-zinc-900">Scoring dimensions</h3>
          <p className="text-xs text-zinc-500">Adjust weights — must total 100 before approving.</p>
        </div>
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
          const description = descriptions[key]?.trim();
          return (
            <div
              key={key}
              className="rounded-xl border border-zinc-100 bg-white p-4 shadow-sm transition hover:shadow-md"
            >
              <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-zinc-900">{formatDim(key)}</p>
                    <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600">
                      {w}%
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                    {description ||
                      `What strong ${formatDim(key).toLowerCase()} evidence looks like for this role.`}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3 lg:w-48">
                  <input
                    type="range"
                    min={1}
                    max={100}
                    value={w}
                    onChange={(e) => setWeight(key, Number(e.target.value))}
                    className="w-full accent-amber-500 lg:w-28"
                    aria-label={`${formatDim(key)} weight`}
                  />
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={w}
                    onChange={(e) => setWeight(key, Number(e.target.value))}
                    className="w-14 rounded-lg border border-zinc-200 px-2 py-1 text-center text-sm"
                    aria-label={`${formatDim(key)} weight value`}
                  />
                </div>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-300 to-amber-500 transition-all duration-300"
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
