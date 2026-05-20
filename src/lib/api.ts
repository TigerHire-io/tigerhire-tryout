import { getAccessToken } from "./supabase";
import type { ExplanationPayload, IdealCandidateProfile, JdBasePayload } from "./types";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE ?? "https://tigerhire.io").replace(/\/$/, "");

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getAccessToken();
  if (!token) throw new Error("Not signed in");

  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type") && !(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = typeof data.error === "string" ? data.error : `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data as T;
}

export async function generateJdBase(jdText: string, title?: string): Promise<JdBasePayload> {
  return apiFetch<JdBasePayload>("/api/tryout/jd-base/generate", {
    method: "POST",
    body: JSON.stringify({ jd_text: jdText, title }),
  });
}

export async function updateJdBase(payload: {
  jobId: string;
  weights?: Record<string, number>;
  idealCandidateProfile?: IdealCandidateProfile;
  fitThresholds?: JdBasePayload["fit_thresholds"];
  roleTitle?: string;
}): Promise<JdBasePayload> {
  return apiFetch<JdBasePayload>("/api/tryout/jd-base", {
    method: "PUT",
    body: JSON.stringify({
      jobId: payload.jobId,
      weights: payload.weights,
      idealCandidateProfile: payload.idealCandidateProfile,
      fitThresholds: payload.fitThresholds,
      roleTitle: payload.roleTitle,
    }),
  });
}

export async function approveJdBase(jobId: string): Promise<JdBasePayload> {
  return apiFetch<JdBasePayload>("/api/tryout/jd-base/approve", {
    method: "POST",
    body: JSON.stringify({ jobId }),
  });
}

export interface RawScoreResponse {
  candidateId: string;
  candidateName: string;
  fileName: string;
  fitScore: number;
  band: string;
  bandColor: string;
  dimensions: Record<string, { value: number; weight: number; contribution: number }>;
  green_flags: string[];
  red_flags: string[];
  verdict?: { label: string };
  slotsUsed?: number;
  slotsRemaining?: number;
}

export async function scoreCv(jobId: string, file: File): Promise<RawScoreResponse> {
  const form = new FormData();
  form.append("file", file);
  form.append("jobId", jobId);
  return apiFetch<RawScoreResponse>("/api/tryout/score", { method: "POST", body: form });
}

export async function fetchExplanation(
  jobId: string,
  candidateId: string,
): Promise<ExplanationPayload> {
  return apiFetch<ExplanationPayload>("/api/tryout/explanation", {
    method: "POST",
    body: JSON.stringify({ jobId, candidateId }),
  });
}
