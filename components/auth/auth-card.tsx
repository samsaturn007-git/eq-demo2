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

      if (signInError) {
        setError(signInError.message);
        setLoading(false);
        return;
      }

      router.push(nextPath);
      router.refresh();
      return;
    }

    const { data, error: signUpError } = await supabase.auth.signUp({ email, password });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    if (data.session) {
      router.push("/app/home");
      router.refresh();
      return;
    }

    setMessage("Account created. Check your email to confirm before logging in.");
    setLoading(false);
  }

  return (
    <Card className="w-full max-w-md p-7 dark:border-slate-700 dark:bg-slate-900/80">
      <div className="mb-6">
        <div className="flex items-center justify-between gap-2">
          <EquatorLogo showName size="md" />
          <ThemeToggle compact />
        </div>
        <p className="mt-4 font-[var(--font-display)] text-xs uppercase tracking-[0.2em] text-ocean dark:text-sky-300">Equator</p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100">{isLogin ? "Welcome back" : "Create your account"}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {isLogin ? "Sign in to access your dashboard." : "Start your multi-tenant dashboard workspace."}
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          Email
          <Input
            className="mt-1 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            type="email"
            placeholder="you@company.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>

        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          Password
          <Input
            className="mt-1 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={8}
            required
          />
        </label>

        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        {message ? <p className="text-sm text-mint">{message}</p> : null}

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Please wait..." : isLogin ? "Login" : "Create account"}
        </Button>
      </form>

      <p className="mt-5 text-sm text-slate-600 dark:text-slate-400">
        {isLogin ? "Need an account?" : "Already have an account?"} {" "}
        <Link href={isLogin ? "/signup" : "/login"} className="font-medium text-ocean hover:underline">
          {isLogin ? "Sign up" : "Log in"}
        </Link>
      </p>
    </Card>
  );
}
