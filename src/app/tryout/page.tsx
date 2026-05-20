"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { approveJdBase, generateJdBase, updateJdBase } from "@/lib/api";
import { supabase } from "@/lib/supabase";
import type { FitThresholds, IdealCandidateProfile, JdBasePayload, TryoutStep } from "@/lib/types";
import { Stepper } from "@/components/Stepper";
import { JDInput } from "@/components/JDInput";
import { RubricEditor } from "@/components/RubricEditor";
import { ICPEditor } from "@/components/ICPEditor";
import { ScoreResults } from "@/components/ScoreResults";

const DEFAULT_THRESHOLDS: FitThresholds = {
  strong: 78,
  good: 60,
  moderate: 40,
  weak: 25,
};

export default function TryoutPage() {
  const router = useRouter();
  const [step, setStep] = useState<TryoutStep>(1);
  const [jdBase, setJdBase] = useState<JdBasePayload | null>(null);
  const [weights, setWeights] = useState<Record<string, number>>({});
  const [descriptions, setDescriptions] = useState<Record<string, string>>({});
  const [icp, setIcp] = useState<IdealCandidateProfile | null>(null);
  const [thresholds, setThresholds] = useState<FitThresholds>(DEFAULT_THRESHOLDS);
  const [thresholdsOpen, setThresholdsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [slotsUsed, setSlotsUsed] = useState(0);
  const [scoreKey, setScoreKey] = useState(0);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) router.replace("/");
    });
  }, [router]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/");
  }

  const applyJdBase = useCallback((payload: JdBasePayload) => {
    setJdBase(payload);
    setWeights(payload.weights);
    setDescriptions(payload.dimension_descriptions ?? {});
    setIcp(
      payload.ideal_candidate_profile ?? {
        summary: "",
        must_haves: [],
        nice_to_haves: [],
        benchmarks: {},
        years_range: "",
      },
    );
    setThresholds(payload.fit_thresholds ?? DEFAULT_THRESHOLDS);
  }, []);

  async function handleGenerate(jdText: string) {
    setLoading(true);
    setError(null);
    try {
      const payload = await generateJdBase(jdText);
      applyJdBase(payload);
      setStep(2);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveAndApprove() {
    if (!jdBase || !icp) return;
    const weightTotal = Object.values(weights).reduce((a, b) => a + b, 0);
    if (weightTotal !== 100) {
      setError("Dimension weights must sum to 100 before approving.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const updated = await updateJdBase({
        jobId: jdBase.job_id,
        weights,
        idealCandidateProfile: icp,
        fitThresholds: thresholds,
        roleTitle: jdBase.role_title,
      });
      applyJdBase(updated);
      const approved = await approveJdBase(jdBase.job_id);
      applyJdBase(approved);
      setStep(4);
      setSlotsUsed(0);
      setScoreKey((k) => k + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Approve failed");
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setJdBase(null);
    setStep(1);
    setSlotsUsed(0);
    setScoreKey((k) => k + 1);
    setError(null);
  }

  return (
    <div className="mx-auto flex min-h-full max-w-3xl flex-col px-4 py-6 sm:px-6">
      <header className="mb-8 flex items-center justify-between gap-4">
        <p className="text-lg font-bold text-zinc-900">
          Tiger<span className="text-amber-500">Hire</span>
        </p>
        <Stepper current={step} />
        <button
          type="button"
          onClick={handleLogout}
          className="text-xs font-medium text-zinc-500 hover:text-zinc-800"
        >
          Log out
        </button>
      </header>

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-3 rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <span className="mt-0.5 shrink-0 text-red-500" aria-hidden>
            ⚠
          </span>
          <span>{error}</span>
        </div>
      )}

      <main className="flex-1 pb-12">
        {step === 1 && <JDInput loading={loading} onGenerate={handleGenerate} />}

        {step === 2 && icp && jdBase && (
          <div className="space-y-6">
            <RubricEditor
              weights={weights}
              descriptions={descriptions}
              context={jdBase.context}
              roleTitle={jdBase.role_title}
              source={jdBase.source}
              onChange={setWeights}
            />
            <ICPEditor icp={icp} onChange={setIcp} />

            <details
              open={thresholdsOpen}
              onToggle={(e) => setThresholdsOpen((e.target as HTMLDetailsElement).open)}
              className="rounded-xl border border-zinc-100 bg-white p-4"
            >
              <summary className="cursor-pointer text-sm font-medium text-zinc-700">
                Score thresholds (optional)
              </summary>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {(["strong", "good", "moderate", "weak"] as const).map((k) => (
                  <label key={k} className="text-xs text-zinc-600 capitalize">
                    {k} ≥
                    <input
                      type="number"
                      value={thresholds[k]}
                      onChange={(e) =>
                        setThresholds({ ...thresholds, [k]: Number(e.target.value) })
                      }
                      className="mt-1 w-full rounded border border-zinc-200 px-2 py-1"
                    />
                  </label>
                ))}
              </div>
            </details>

            <button
              type="button"
              disabled={loading}
              onClick={() => setStep(3)}
              className="w-full rounded-xl bg-zinc-900 py-3 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-50 sm:w-auto sm:px-8"
            >
              Continue to approve
            </button>
          </div>
        )}

        {step === 3 && jdBase && (
          <div className="space-y-6 text-center">
            <div className="rounded-2xl border border-zinc-100 bg-white p-8 shadow-sm">
              <h2 className="text-xl font-semibold text-zinc-900">Ready to score</h2>
              <p className="mt-2 text-sm text-zinc-500">
                Role: <strong>{jdBase.role_title}</strong> — {Object.keys(weights).length}{" "}
                dimensions, weights total {Object.values(weights).reduce((a, b) => a + b, 0)}.
              </p>
              <button
                type="button"
                disabled={loading}
                onClick={handleSaveAndApprove}
                className="mt-6 rounded-xl bg-amber-500 px-8 py-3 text-sm font-semibold text-white hover:bg-amber-600 disabled:opacity-50"
              >
                {loading ? "Approving…" : "Approve & start scoring"}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="text-sm text-zinc-500 underline"
            >
              Back to edit blueprint
            </button>
          </div>
        )}

        {step === 4 && jdBase && (
          <ScoreResults
            key={scoreKey}
            jobId={jdBase.job_id}
            slotsUsed={slotsUsed}
            onSlotsChange={setSlotsUsed}
            onReset={handleReset}
          />
        )}
      </main>
    </div>
  );
}
