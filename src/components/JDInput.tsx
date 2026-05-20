"use client";

import { useRef, useState } from "react";
import { extractJdFromFile } from "@/lib/api";
import { BlueprintLoading } from "@/components/BlueprintLoading";

interface JDInputProps {
  loading: boolean;
  onGenerate: (text: string) => void;
}

export function JDInput({ loading, onGenerate }: JDInputProps) {
  const [text, setText] = useState("");
  const [attachedName, setAttachedName] = useState<string | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [attachError, setAttachError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const busy = loading || extracting;
  const charCount = text.trim().length;
  const canGenerate = charCount >= 50 && !busy;

  async function handleFile(file: File) {
    setAttachError(null);
    setExtracting(true);
    try {
      const result = await extractJdFromFile(file);
      setText(result.jd_text);
      setAttachedName(result.file_name);
    } catch (err) {
      setAttachedName(null);
      setAttachError(err instanceof Error ? err.message : "Could not read that file.");
    } finally {
      setExtracting(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function clearAttachment() {
    setAttachedName(null);
    setAttachError(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  if (loading) {
    return <BlueprintLoading fileName={attachedName} />;
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
          Paste your job description
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-zinc-500">
          Paste text or attach a file — TigerHire builds a custom scoring blueprint in seconds.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-sm">
        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (attachError) setAttachError(null);
          }}
          placeholder="Paste the full job description here (minimum 50 characters)…"
          rows={12}
          className="w-full resize-none border-0 bg-transparent p-4 text-sm leading-relaxed text-zinc-800 outline-none placeholder:text-zinc-400 disabled:opacity-60"
          disabled={busy}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 bg-zinc-50/50 px-4 py-2">
          <span className="text-xs text-zinc-400">
            {charCount > 0 ? `${charCount.toLocaleString()} characters` : "Min. 50 characters"}
          </span>
          {charCount >= 50 && (
            <span className="text-xs font-medium text-emerald-600">Ready to generate</span>
          )}
        </div>
      </div>

      {attachedName && (
        <div className="flex items-center gap-2">
          <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm text-emerald-800">
            {extracting ? (
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-emerald-300 border-t-emerald-600" />
            ) : (
              <DocIcon className="h-4 w-4 shrink-0 text-emerald-600" />
            )}
            <span className="truncate font-medium">{attachedName}</span>
            <button
              type="button"
              onClick={clearAttachment}
              disabled={busy}
              className="ml-1 rounded-full p-0.5 text-emerald-600/70 hover:bg-emerald-100 hover:text-emerald-900 disabled:opacity-50"
              aria-label="Remove attachment"
            >
              <CloseIcon className="h-3.5 w-3.5" />
            </button>
          </span>
        </div>
      )}

      {attachError && (
        <div className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          {attachError}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
        <input
          ref={fileRef}
          type="file"
          accept=".pdf,.doc,.docx,.txt,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
          className="hidden"
          disabled={busy}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleFile(file);
          }}
        />
        <button
          type="button"
          disabled={busy}
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-5 py-3 text-sm font-medium text-zinc-700 shadow-sm transition hover:border-zinc-300 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-1"
        >
          <UploadIcon className="h-4 w-4 text-zinc-500" />
          {extracting ? "Reading file…" : "Attach JD file"}
        </button>
        <button
          type="button"
          disabled={!canGenerate}
          onClick={() => onGenerate(text.trim())}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-amber-500/20 transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-400 disabled:shadow-none sm:flex-[1.2]"
        >
          Generate Scoring Blueprint
          <ArrowIcon className="h-4 w-4" />
        </button>
      </div>
      <p className="text-center text-xs text-zinc-400">PDF, Word, or TXT · up to 10 MB</p>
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

function UploadIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 16V4m0 0 4 4m-4-4-4 4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArrowIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M5 12h14m0 0-5-5m5 5-5 5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M18 6 6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
