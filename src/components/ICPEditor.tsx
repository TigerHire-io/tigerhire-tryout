"use client";

import type { IdealCandidateProfile } from "@/lib/types";

interface ICPEditorProps {
  icp: IdealCandidateProfile;
  onChange: (icp: IdealCandidateProfile) => void;
}

function EditableList({
  label,
  items,
  onChange,
}: {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
}) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-zinc-700">{label}</p>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2">
            <input
              value={item}
              onChange={(e) => {
                const next = [...items];
                next[i] = e.target.value;
                onChange(next);
              }}
              className="flex-1 rounded-lg border border-zinc-200 px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={() => onChange(items.filter((_, j) => j !== i))}
              className="text-zinc-400 hover:text-red-500"
              aria-label="Remove"
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => onChange([...items, ""])}
        className="mt-2 text-xs font-medium text-amber-600 hover:text-amber-700"
      >
        + Add item
      </button>
    </div>
  );
}

export function ICPEditor({ icp, onChange }: ICPEditorProps) {
  return (
    <div className="space-y-5 rounded-xl border border-zinc-100 bg-zinc-50/50 p-4">
      <h3 className="text-lg font-semibold text-zinc-900">Ideal candidate profile</h3>

      <div>
        <label className="mb-1 block text-sm font-medium text-zinc-700">Summary</label>
        <textarea
          value={icp.summary}
          onChange={(e) => onChange({ ...icp, summary: e.target.value })}
          rows={4}
          className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-zinc-700">Years of experience</label>
        <input
          value={icp.years_range}
          onChange={(e) => onChange({ ...icp, years_range: e.target.value })}
          className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm"
        />
      </div>

      <EditableList
        label="Must-haves"
        items={icp.must_haves}
        onChange={(must_haves) => onChange({ ...icp, must_haves })}
      />
      <EditableList
        label="Nice-to-haves"
        items={icp.nice_to_haves}
        onChange={(nice_to_haves) => onChange({ ...icp, nice_to_haves })}
      />
    </div>
  );
}
