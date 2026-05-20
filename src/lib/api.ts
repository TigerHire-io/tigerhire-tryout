import { getAccessToken } from "./supabase";
import type { ExplanationPayload, IdealCandidateProfile, JdBasePayload } from "./types";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE ?? "https://tigerhire.io").replace(/\/$/, "");

function parseApiError(data: unknown, status: number): string {
  if (data && typeof data === "object" && "error" in data) {
    const err = (data as { error?: unknown }).error;
    if (typeof err === "string" && err.trim()) return err;
    if (err && typeof err === "object" && "message" in err) {
      const message = (err as { message?: unknown }).message;
      if (typeof message === "string" && message.trim()) return message;
    }
  }
  return `Request failed (${status})`;
}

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
    throw new Error(parseApiError(data, res.status));
  }
  return data as T;
}

export async function generateJdBase(jdText: string, title?: string): Promise<JdBasePayload> {
  return apiFetch<JdBasePayload>("/api/tryout/jd-base/generate", {
    method: "POST",
    body: JSON.stringify({ jd_text: jdText, title }),
  });
}

export async function extractJdFromFile(file: File): Promise<{ jd_text: string; file_name: string }> {
  const form = new FormData();
  form.append("file", file);
  return apiFetch<{ jd_text: string; file_name: string; character_count: number }>(
    "/api/tryout/jd-base/extract",
    { method: "POST", body: form },
  );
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
  explanation?: ExplanationPayload | null;
  explanationPending?: boolean;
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
