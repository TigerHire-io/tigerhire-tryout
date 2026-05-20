"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { getNextDemoAccount, peekNextDemoAccount, TRYOUT_DEMO_ACCOUNTS } from "@/lib/demo-accounts";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [nextDemoLabel, setNextDemoLabel] = useState(TRYOUT_DEMO_ACCOUNTS[0].label);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.replace("/tryout");
    });
    setNextDemoLabel(peekNextDemoAccount().label);
  }, [router]);

  async function signInWithCredentials(nextEmail: string, nextPassword: string) {
    setLoading(true);
    setError(null);
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: nextEmail,
      password: nextPassword,
    });
    setLoading(false);
    if (signInError) {
      setError(signInError.message);
      return;
    }
    router.push("/tryout");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    await signInWithCredentials(email, password);
  }

  function handleDemoLogin() {
    const account = getNextDemoAccount();
    setEmail(account.email);
    setPassword(account.password);
    setNextDemoLabel(peekNextDemoAccount().label);
    void signInWithCredentials(account.email, account.password);
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <p className="text-2xl font-bold tracking-tight text-zinc-900">
            Tiger<span className="text-amber-500">Hire</span>
          </p>
          <p className="mt-2 text-sm text-zinc-500">Tryout — AI scoring demo</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-zinc-100 bg-white p-6 shadow-lg shadow-zinc-100/80"
        >
          <h1 className="text-lg font-semibold text-zinc-900">Sign in</h1>
          <p className="mt-1 text-xs text-zinc-500">
            Use a shared demo account below, or enter credentials manually.
          </p>

          <label className="mt-5 block text-sm font-medium text-zinc-700">
            Email
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2.5 text-sm outline-none ring-amber-400 focus:ring-2"
            />
          </label>

          <label className="mt-4 block text-sm font-medium text-zinc-700">
            Password
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2.5 text-sm outline-none ring-amber-400 focus:ring-2"
            />
          </label>

          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded-xl bg-amber-500 py-3 text-sm font-semibold text-white hover:bg-amber-600 disabled:opacity-50"
          >
            {loading ? "Signing in…" : "Continue to tryout"}
          </button>

          <div className="mt-4 border-t border-zinc-100 pt-4">
            <button
              type="button"
              disabled={loading}
              onClick={handleDemoLogin}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-3 text-sm font-semibold text-zinc-800 hover:bg-zinc-100 disabled:opacity-50"
            >
              {loading ? "Signing in…" : `Use next demo account (${nextDemoLabel})`}
            </button>
            <p className="mt-2 text-center text-[11px] leading-relaxed text-zinc-500">
              {TRYOUT_DEMO_ACCOUNTS.length} shared accounts rotate automatically so each visitor gets
              their own 5-CV scoring slot.
            </p>
          </div>
        </form>
      </div>
    </main>
  );
}
