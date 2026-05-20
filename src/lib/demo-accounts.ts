/** Shared tryout demo credentials — rotate to spread load across the 5-CV-per-job cap. */
export const TRYOUT_DEMO_PASSWORD = "TryoutDemo2026!";

export const TRYOUT_DEMO_ACCOUNTS = Array.from({ length: 10 }, (_, i) => {
  const suffix = String(i + 1).padStart(2, "0");
  return {
    email: `demo${suffix}@tryout.tigerhire.io`,
    password: TRYOUT_DEMO_PASSWORD,
    label: `Demo ${suffix}`,
  };
});

const ROTATION_KEY = "tigerhire-tryout-demo-index";

function nextIndexFromStorage(): number {
  if (typeof window === "undefined") return 0;
  const raw = window.localStorage.getItem(ROTATION_KEY);
  const last = raw ? Number.parseInt(raw, 10) : -1;
  return Number.isFinite(last) ? (last + 1) % TRYOUT_DEMO_ACCOUNTS.length : 0;
}

/** Preview the account that will be used on the next demo login (does not advance). */
export function peekNextDemoAccount() {
  return TRYOUT_DEMO_ACCOUNTS[nextIndexFromStorage()];
}

/** Pick the next demo account (round-robin via localStorage). */
export function getNextDemoAccount() {
  const nextIndex = nextIndexFromStorage();
  if (typeof window !== "undefined") {
    window.localStorage.setItem(ROTATION_KEY, String(nextIndex));
  }
  return TRYOUT_DEMO_ACCOUNTS[nextIndex];
}
