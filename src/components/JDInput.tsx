"use client";

import { useRef, useState } from "react";

interface JDInputProps {
  loading: boolean;
  onGenerate: (text: string) => void;
}

export function JDInput({ loading, onGenerate }: JDInputProps) {
  const [text, setText] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    if (file.type !== "application/pdf") {
      alert("Please upload a PDF job description.");
      return;
    }
    const form = new FormData();
    // Client-side: read as text isn't reliable for PDF — user should paste for now
    alert("For best results, paste JD text below. PDF text extraction runs on the server during scoring.");
    fileRef.current!.value = "";
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-zinc-900">Paste your job description</h2>
        <p className="mt-1 text-sm text-zinc-500">
          TigerHire turns your JD into a scoring blueprint in under 10 seconds.
        </p>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste the full job description here (minimum 50 characters)…"
        rows={14}
        className="w-full rounded-xl border border-zinc-200 bg-white p-4 text-sm leading-relaxed shadow-sm outline-none ring-amber-400 focus:ring-2"
        disabled={loading}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="cursor-pointer text-sm text-zinc-500 hover:text-zinc-700">
          <input
            ref={fileRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
          Optional: attach JD PDF (paste text above for generation)
        </label>
        <button
          type="button"
          disabled={loading || text.trim().length < 50}
          onClick={() => onGenerate(text.trim())}
          className="rounded-xl bg-amber-500 px-6 py-3 text-sm font-semibold text-white shadow transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Analyzing your JD…" : "Generate Scoring Blueprint"}
        </button>
      </div>

      {loading && (
        <div className="animate-pulse space-y-3 rounded-xl border border-zinc-100 bg-zinc-50 p-4">
          <div className="h-4 w-1/3 rounded bg-zinc-200" />
          <div className="h-20 rounded bg-zinc-200" />
          <div className="h-20 rounded bg-zinc-200" />
          <p className="text-sm text-zinc-500">Analyzing your JD…</p>
        </div>
      )}
    </div>
  );
}
