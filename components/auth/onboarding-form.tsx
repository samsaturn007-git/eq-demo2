"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { EquatorLogo } from "@/components/branding/EquatorLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { createBrowserClient } from "@/lib/supabase/browser";

export function OnboardingForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [category, setCategory] = useState("");
  const [tone, setTone] = useState("");
  const [languages, setLanguages] = useState("en");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function extractErrorDetails(details: unknown): string | null {
    if (!details) {
      return null;
    }

    if (typeof details === "string") {
      return details;
    }

    if (typeof details === "object") {
      const maybe = details as {
        message?: unknown;
        details?: unknown;
        hint?: unknown;
        code?: unknown;
        debug?: unknown;
      };

      const parts = [maybe.message, maybe.details, maybe.hint, maybe.code]
        .filter((value): value is string => typeof value === "string" && value.length > 0);

      if (maybe.debug && typeof maybe.debug === "object") {
        parts.push(JSON.stringify(maybe.debug));
      }

      if (parts.length > 0) {
        return parts.join(" | ");
      }
    }

    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createBrowserClient();
      const {
        data: { session }
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        setError("Session expired. Please log in again.");
        setLoading(false);
        router.push("/login");
        return;
      }

      const response = await fetch("/api/onboarding/complete", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`
        },
        body: JSON.stringify({
          name,
          city,
          category,
          tone,
          languages: languages
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean)
        })
      });

      const rawBody = await response.text();
      const payload = (() => {
        if (!rawBody) {
          return null;
        }
        try {
          return JSON.parse(rawBody) as { error?: string; details?: unknown };
        } catch {
          return null;
        }
      })();

      if (!response.ok) {
        const errorMessage = payload?.error ?? `Failed to complete onboarding (HTTP ${response.status}).`;
        const details = extractErrorDetails(payload?.details) ?? (rawBody ? rawBody.slice(0, 240) : null);
        setError(details ? `${errorMessage} (${details})` : errorMessage);
        setLoading(false);
        return;
      }

      router.push("/app/home");
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unexpected client error";
      setError(`Failed to complete onboarding. (${message})`);
      setLoading(false);
      return;
    }
  }

  return (
    <Card className="w-full max-w-lg p-7 dark:border-slate-700 dark:bg-slate-900/80">
      <div className="flex items-center justify-between gap-3">
        <EquatorLogo showName size="md" />
        <ThemeToggle compact />
      </div>
      <h1 className="mt-5 font-[var(--font-display)] text-2xl font-semibold text-slate-900 dark:text-slate-100">Set up your business workspace</h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">This creates your first business tenant and membership.</p>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          Business name
          <Input
            className="mt-1 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            placeholder="Acme Growth Co"
            value={name}
            onChange={(event) => setName(event.target.value)}
            minLength={2}
            required
          />
        </label>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            City
            <Input className="mt-1 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" placeholder="Mumbai" value={city} onChange={(event) => setCity(event.target.value)} />
          </label>

          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Category
            <Input
              className="mt-1 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              placeholder="D2C, Services, Retail..."
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            />
          </label>
        </div>

        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          Brand tone
          <Input
            className="mt-1 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            placeholder="Friendly, direct, premium..."
            value={tone}
            onChange={(event) => setTone(event.target.value)}
          />
        </label>

        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          Languages (comma-separated)
          <Input
            className="mt-1 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            placeholder="en, hi"
            value={languages}
            onChange={(event) => setLanguages(event.target.value)}
          />
        </label>

        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        <Button type="submit" disabled={loading}>
          {loading ? "Creating workspace..." : "Complete onboarding"}
        </Button>
      </form>
    </Card>
  );
}
