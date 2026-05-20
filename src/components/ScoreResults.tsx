"use client";

import { useCallback, useRef, useState } from "react";
import { fetchExplanation, scoreCv } from "@/lib/api";
import type { ScoreResult } from "@/lib/types";
import { ScoreCard } from "./ScoreCard";

const MAX_FILES = 5;

interface ScoreResultsProps {
  jobId: string;
  slotsUsed: number;
  onSlotsChange: (used: number) => void;
  onReset: () => void;
}

export function ScoreResults({ jobId, slotsUsed, onSlotsChange, onReset }: ScoreResultsProps) {
  const [results, setResults] = useState<ScoreResult[]>([]);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const remaining = MAX_FILES - slotsUsed;

  const loadExplanation = useCallback(
    async (candidateId: string, fileName: string) => {
      try {
        const explanation = await fetchExplanation(jobId, candidateId);
        setResults((prev) =>
          prev.map((r) =>
            r.candidateId === candidateId
              ? { ...r, explanation, status: "explained" as const }
              : r,
          ),
        );
      } catch (err) {
        setResults((prev) =>
          prev.map((r) =>
            r.fileName === fileName
              ? {
                  ...r,
                  status: "error" as const,
                  error: err instanceof Error ? err.message : "Explanation failed",
                }
              : r,
          ),
        );
      }
    },
    [jobId],
  );

  const scoreFile = useCallback(
    async (file: File) => {
      setResults((prev) => [
        ...prev,
        {
          candidateId: "",
          candidateName: file.name.replace(/\.pdf$/i, ""),
          fileName: file.name,
          fitScore: 0,
          band: "",
          bandColor: "",
          dimensions: {},
          green_flags: [],
          red_flags: [],
          status: "pending",
        },
      ]);

      try {
        const raw = await scoreCv(jobId, file);
        onSlotsChange(raw.slotsUsed ?? slotsUsed + 1);
        setResults((prev) =>
          prev.map((r) =>
            r.fileName === file.name && r.status === "pending"
              ? {
                  ...r,
                  candidateId: raw.candidateId,
                  candidateName: raw.candidateName,
                  fitScore: raw.fitScore,
                  band: raw.band,
                  bandColor: raw.bandColor,
                  dimensions: raw.dimensions,
                  green_flags: raw.green_flags,
                  red_flags: raw.red_flags,
                  verdict: raw.verdict,
                  explanation: raw.explanation ?? null,
                  status: raw.explanation ? ("explained" as const) : ("scored" as const),
                }
              : r,
          ),
        );
        if (raw.explanationPending !== false && !raw.explanation) {
          void loadExplanation(raw.candidateId, file.name);
        }
      } catch (err) {
        setResults((prev) =>
          prev.map((r) =>
            r.fileName === file.name && r.status === "pending"
              ? {
                  ...r,
                  status: "error" as const,
                  error: err instanceof Error ? err.message : "Scoring failed",
                }
              : r,
          ),
        );
      }
    },
    [jobId, loadExplanation, onSlotsChange, slotsUsed],
  );

  async function handleFiles(files: FileList | null) {
    if (!files?.length || uploading) return;
    const pdfs = Array.from(files).filter((f) => f.type === "application/pdf" || f.name.endsWith(".pdf"));
    if (!pdfs.length) {
      alert("PDF files only.");
      return;
    }
    const allowed = pdfs.slice(0, remaining);
    if (allowed.length < pdfs.length) {
      alert(`Only ${remaining} slot(s) left — uploading first ${allowed.length} file(s).`);
    }
    setUploading(true);
    await Promise.all(allowed.map((f) => scoreFile(f)));
    setUploading(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  const atLimit = remaining <= 0;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-zinc-900">Upload & score CVs</h2>
        <p className="mt-1 text-sm text-zinc-500">
          Drop up to {MAX_FILES} PDFs — all score in parallel. First result in ~8 seconds.
        </p>
      </div>

      {!atLimit ? (
        <label
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-200 bg-zinc-50/50 px-6 py-10 transition hover:border-amber-300 hover:bg-amber-50/30 ${uploading ? "pointer-events-none opacity-60" : ""}`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf"
            multiple
            className="hidden"
            disabled={uploading || atLimit}
            onChange={(e) => handleFiles(e.target.files)}
          />
          <p className="font-medium text-zinc-700">Drop PDFs here or tap to browse</p>
          <p className="mt-1 text-xs text-zinc-500">
            {remaining} of {MAX_FILES} slots remaining
          </p>
        </label>
      ) : (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-center">
          <p className="font-medium text-amber-900">All 5 slots used.</p>
          <button
            type="button"
            onClick={onReset}
            className="mt-2 text-sm font-semibold text-amber-700 underline"
          >
            Try a different JD?
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {results.map((r) => (
          <ScoreCard key={r.fileName + r.candidateId} result={r} />
        ))}
      </div>
    </div>
  );
}
