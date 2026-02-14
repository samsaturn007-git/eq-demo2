"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { EquatorLogo } from "@/components/branding/EquatorLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { createBrowserClient } from "@/lib/supabase/browser";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

type AuthCardProps = {
  mode: "login" | "signup";
};

export function AuthCard({ mode }: AuthCardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = useMemo(() => searchParams.get("next") || "/app/home", [searchParams]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const isLogin = mode === "login";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    const supabase = createBrowserClient();

    if (isLogin) {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) { setError(signInError.message); setLoading(false); return; }
      router.push(nextPath);
      router.refresh();
      return;
    }

    const { data, error: signUpError } = await supabase.auth.signUp({ email, password });
    if (signUpError) { setError(signUpError.message); setLoading(false); return; }
    if (data.session) { router.push("/app/home"); router.refresh(); return; }
    setMessage("Account created. Check your email to confirm before logging in.");
    setLoading(false);
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-8 text-center">
        <div className="mb-6 flex justify-center">
          <EquatorLogo size="lg" />
        </div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Equator Revenue OS</p>
        <h1 className="mt-2 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink dark:text-slate-100">
          {isLogin ? "Welcome back" : "Create your account"}
        </h1>
        <p className="mt-1 text-[13px] text-slate-500">
          {isLogin ? "Sign in to access your dashboard." : "Start your multi-tenant dashboard workspace."}
        </p>
      </div>

      <Card className="p-6">
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-slate-600 dark:text-slate-400">Email</label>
            <Input
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-slate-600 dark:text-slate-400">Password</label>
            <Input
              type="password"
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              required
            />
          </div>

          {error ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">{error}</p> : null}
          {message ? <p className="rounded-lg bg-emerald-50 px-3 py-2 text-[13px] text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">{message}</p> : null}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Please wait..." : isLogin ? "Sign in" : "Create account"}
          </Button>
        </form>
      </Card>

      <div className="mt-4 flex items-center justify-between">
        <p className="text-[13px] text-slate-500">
          {isLogin ? "Need an account?" : "Already have an account?"}{" "}
          <Link href={isLogin ? "/signup" : "/login"} className="font-medium text-magenta hover:underline">
            {isLogin ? "Sign up" : "Log in"}
          </Link>
        </p>
        <ThemeToggle compact />
      </div>
    </div>
  );
}
