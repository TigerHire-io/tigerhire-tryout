export interface FitThresholds {
  strong: number;
  good: number;
  moderate: number;
  weak: number;
}

export interface IdealCandidateProfile {
  summary: string;
  must_haves: string[];
  nice_to_haves: string[];
  benchmarks: Record<string, string>;
  years_range: string;
}

export interface JdBasePayload {
  job_id: string;
  jd_base_id: string;
  role_title: string;
  weights: Record<string, number>;
  dimension_descriptions: Record<string, string>;
  ideal_candidate_profile: IdealCandidateProfile | null;
  fit_thresholds: FitThresholds;
  score_floor?: number;
  context?: string;
  approved_at?: string | null;
  source?: "template" | "generated";
}

export interface ScoreResult {
  candidateId: string;
  candidateName: string;
  fileName: string;
  fitScore: number;
  band: string;
  bandColor: string;
  dimensions: Record<string, { value: number; weight: number; contribution: number }>;
  green_flags: string[];
  red_flags: string[];
  breakdown?: unknown;
  verdict?: { label: string; action?: string };
  explanationPending?: boolean;
  slotsUsed?: number;
  slotsRemaining?: number;
  explanation?: ExplanationPayload | null;
  status: "pending" | "scored" | "explained" | "error";
  error?: string;
}

export interface ExplanationPayload {
  one_line_summary: string;
  key_strengths: string[];
  key_gaps: string[];
  verdict: string | null;
  v2_explanation?: string;
}

export type TryoutStep = 1 | 2 | 3 | 4;
