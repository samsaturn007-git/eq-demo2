"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/EmptyState";
import { SlideOver } from "@/components/ui/SlideOver";
import { Tabs } from "@/components/ui/Tabs";

const DEFAULT_PROMPTS = [
  "Scale creator-attributed revenue by 20% over the next 30 days while protecting margin.",
  "Recover two underperforming campaigns and reduce payout risk in one week.",
  "Increase retention through automation and creator reactivation."
];

type PlanRow = {
  title?: string;
  rationale?: string;
  actionLabel?: string;
  actionType?: string;
};

type SavedPlan = {
  id: string;
  prompt: string;
  confidence: number | null;
  plan: PlanRow[];
  created_at: string;
};

type CompetitiveResult = {
  competitor: string;
  url: string | null;
  creatorOverlapPercent: number;
  contentVolume: {
    competitor: number;
    yourBrand: number;
  };
  differentiationAngles: string[];
};

type StrategyWorkbenchProps = {
  initialPrompt?: string;
};

export function StrategyWorkbench({ initialPrompt }: StrategyWorkbenchProps) {
  const [tab, setTab] = useState("generate");
  const [prompt, setPrompt] = useState(initialPrompt || DEFAULT_PROMPTS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [plan, setPlan] = useState<PlanRow[]>([]);
  const [confidence, setConfidence] = useState<number | null>(null);
  const [saved, setSaved] = useState<SavedPlan[]>([]);
  const [savedLoading, setSavedLoading] = useState(false);
  const [competitiveLoading, setCompetitiveLoading] = useState(false);
  const [competitive, setCompetitive] = useState<CompetitiveResult | null>(null);
  const [competitorName, setCompetitorName] = useState("");
  const [competitorUrl, setCompetitorUrl] = useState("");

  const [slideoverOpen, setSlideoverOpen] = useState(false);
  const [actionMode, setActionMode] = useState<"campaign" | "automation">("campaign");
  const [actionTitle, setActionTitle] = useState("");
  const [actionObjective, setActionObjective] = useState("");
  const [actionSubmitting, setActionSubmitting] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  useEffect(() => {
    if (tab !== "saved") return;

    let active = true;

    async function fetchSaved() {
      setSavedLoading(true);
      const response = await fetch("/api/strategy-plans");
      const payload = (await response.json().catch(() => ({ plans: [] }))) as {
        plans?: SavedPlan[];
      };

      if (!active) return;

      setSaved(payload.plans ?? []);
      setSavedLoading(false);
    }

    fetchSaved();

    return () => {
      active = false;
    };
  }, [tab]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const response = await fetch("/api/ai/strategy/plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt })
    });

    const payload = (await response.json().catch(() => null)) as
      | { error?: string; confidence?: number; plan?: PlanRow[] }
      | null;

    if (!response.ok) {
      setError(payload?.error ?? "Unable to generate strategy plan.");
      setLoading(false);
      return;
    }

    setPlan(payload?.plan ?? []);
    setConfidence(typeof payload?.confidence === "number" ? payload.confidence : null);
    setLoading(false);
  }

  async function saveStrategy() {
    if (plan.length === 0) {
      setError("Generate a plan before saving.");
      return;
    }

    const response = await fetch("/api/strategy-plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, confidence: confidence ?? undefined, plan })
    });

    const payload = (await response.json().catch(() => null)) as { warning?: string } | null;

    if (!response.ok) {
      setError("Unable to save strategy.");
      return;
    }

    setError(payload?.warning ? `Saved in demo mode. ${payload.warning}` : "Strategy saved.");
  }

  function openActionPanel(mode: "campaign" | "automation", row: PlanRow) {
    setActionMode(mode);
    setActionTitle(row.title ?? "Untitled action");
    setActionObjective(row.rationale ?? "");
    setActionMessage(null);
    setSlideoverOpen(true);
  }

  async function submitAction() {
    setActionSubmitting(true);

    const target = actionMode === "campaign" ? "/api/campaigns" : "/api/automations";

    const body =
      actionMode === "campaign"
        ? {
            name: actionTitle,
            objective: actionObjective,
            budget: 50000,
            commission_rate: 0.14
          }
        : {
            name: actionTitle,
            trigger: { event: "manual_create_from_strategy" },
            conditions: { required: true },
            actions: { type: "notify_owner", context: actionObjective }
          };

    const response = await fetch(target, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    const payload = (await response.json().catch(() => null)) as
      | {
          persisted?: boolean;
          warning?: string;
          campaign?: { id?: string };
          automation?: { id?: string };
        }
      | null;

    if (!response.ok) {
      setActionMessage("Unable to create from step.");
      setActionSubmitting(false);
      return;
    }

    const id = payload?.campaign?.id ?? payload?.automation?.id;
    const suffix = payload?.persisted ? "Created successfully." : `Created in demo mode. ${payload?.warning ?? ""}`;
    setActionMessage(id ? `${suffix} ID: ${id.slice(0, 8)}` : suffix);
    setActionSubmitting(false);
  }

  async function runCompetitive(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCompetitiveLoading(true);
    setCompetitive(null);
    setError(null);

    const response = await fetch("/api/ai/strategy/competitive", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ competitor: competitorName, url: competitorUrl || undefined })
    });

    const payload = (await response.json().catch(() => null)) as CompetitiveResult | { error?: string } | null;

    if (!response.ok) {
      let message = "Unable to run competitive analysis.";
      if (payload && typeof payload === "object" && "error" in payload && typeof payload.error === "string") {
        message = payload.error;
      }
      setError(message);
      setCompetitiveLoading(false);
      return;
    }

    setCompetitive(payload as CompetitiveResult);
    setCompetitiveLoading(false);
  }

  const sortedSaved = useMemo(
    () => [...saved].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
    [saved]
  );

  return (
    <Card className="space-y-4">
      <Tabs
        tabs={[
          { id: "generate", label: "Generate Plan" },
          { id: "saved", label: "Saved Strategies", count: saved.length },
          { id: "intel", label: "Competitive Intel" }
        ]}
        value={tab}
        onValueChange={setTab}
      />

      {tab === "generate" ? (
        <>
          <div>
            <p className="text-sm font-semibold text-ink">Strategy Goal</p>
            <p className="mt-0.5 text-[12px] text-slate-500">Select a template or write your own growth objective.</p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {DEFAULT_PROMPTS.map((item, index) => (
              <button
                key={item}
                type="button"
                onClick={() => setPrompt(item)}
                className="rounded-md border border-slate-100 bg-white px-2.5 py-1 text-[11px] text-slate-500 transition-colors hover:border-magenta/20 hover:text-magenta dark:border-white/5 dark:bg-white/[0.03] dark:text-slate-400"
              >
                Template {index + 1}
              </button>
            ))}
          </div>

          <form className="space-y-3" onSubmit={onSubmit}>
            <textarea
              className="min-h-28 w-full rounded-lg border border-slate-200 bg-white p-3 text-[13px] text-slate-700 placeholder:text-slate-400 focus:border-magenta/40 focus:outline-none focus:ring-2 focus:ring-magenta/10 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              required
            />
            <div className="flex items-center gap-2">
              <Button type="submit" disabled={loading}>
                {loading ? "Generating..." : "Generate Strategy Plan"}
              </Button>
              <Button type="button" variant="secondary" onClick={saveStrategy}>
                Save Strategy
              </Button>
            </div>
          </form>

          {error ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">{error}</p> : null}
          {confidence !== null ? (
            <div className="flex items-center gap-2">
              <p className="text-[11px] text-slate-400">Model confidence:</p>
              <Badge variant={confidence > 0.7 ? "success" : "warning"}>{(confidence * 100).toFixed(0)}%</Badge>
            </div>
          ) : null}

          {plan.length > 0 ? (
            <div className="space-y-2">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Generated Plan</p>
              {plan.map((item, index) => (
                <div key={`${item.title}-${index}`} className="rounded-lg border border-slate-100 p-3 dark:border-white/5">
                  <p className="text-[13px] font-medium text-slate-700 dark:text-slate-300">{item.title ?? `Step ${index + 1}`}</p>
                  <p className="mt-1 text-[12px] text-slate-500">{item.rationale ?? "No rationale provided."}</p>

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Button size="sm" variant="secondary" onClick={() => openActionPanel("campaign", item)}>
                      Create Campaign
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => openActionPanel("automation", item)}>
                      Create Automation
                    </Button>
                    {item.actionLabel ? <Badge variant="magenta">{item.actionLabel}</Badge> : null}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No plan generated yet"
              description="Generate a strategy to unlock campaign and automation-ready action steps."
            />
          )}
        </>
      ) : null}

      {tab === "saved" ? (
        <div className="space-y-2">
          {savedLoading ? <p className="text-sm text-slate-500">Loading saved strategies...</p> : null}
          {!savedLoading && sortedSaved.length === 0 ? (
            <EmptyState
              title="No saved strategies"
              description="Save generated plans to build your strategy knowledge base."
              actionLabel="Back To Generate"
              onAction={() => setTab("generate")}
            />
          ) : null}
          {sortedSaved.map((item) => (
            <div key={item.id} className="rounded-lg border border-slate-100 p-3 dark:border-white/5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[13px] font-medium text-slate-700 dark:text-slate-200">{item.prompt}</p>
                <Badge variant="info">{new Date(item.created_at).toLocaleDateString()}</Badge>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <Badge variant={Number(item.confidence ?? 0) > 0.7 ? "success" : "warning"}>
                  Confidence {(Number(item.confidence ?? 0) * 100).toFixed(0)}%
                </Badge>
                <button
                  type="button"
                  onClick={() => {
                    setPrompt(item.prompt);
                    setPlan(item.plan);
                    setConfidence(item.confidence);
                    setTab("generate");
                  }}
                  className="rounded-md border border-slate-200 px-2.5 py-1 text-xs text-slate-600 transition hover:border-magenta/30 hover:text-magenta dark:border-white/10 dark:text-slate-300"
                >
                  Load
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {tab === "intel" ? (
        <div className="space-y-3">
          <form className="grid gap-2 md:grid-cols-[1fr_1fr_auto]" onSubmit={runCompetitive}>
            <input
              value={competitorName}
              onChange={(event) => setCompetitorName(event.target.value)}
              placeholder="Competitor name"
              required
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-magenta/40 focus:outline-none dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-100"
            />
            <input
              value={competitorUrl}
              onChange={(event) => setCompetitorUrl(event.target.value)}
              placeholder="https://competitor.com (optional)"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-magenta/40 focus:outline-none dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-100"
            />
            <Button type="submit" disabled={competitiveLoading}>
              {competitiveLoading ? "Analyzing..." : "Analyze"}
            </Button>
          </form>

          {competitive ? (
            <div className="space-y-2 rounded-xl border border-slate-100 p-3 dark:border-white/10">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-ink dark:text-slate-100">{competitive.competitor}</p>
                {competitive.url ? (
                  <Link href={competitive.url} target="_blank" className="text-xs text-magenta underline">
                    Website
                  </Link>
                ) : null}
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-lg border border-slate-100 p-2.5 dark:border-white/10">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">Creator Overlap</p>
                  <p className="mt-1 text-lg font-semibold text-ink dark:text-slate-100">{competitive.creatorOverlapPercent}%</p>
                </div>
                <div className="rounded-lg border border-slate-100 p-2.5 dark:border-white/10">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">Content Volume</p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-200">Them {competitive.contentVolume.competitor} / You {competitive.contentVolume.yourBrand}</p>
                </div>
              </div>

              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Differentiation Angles</p>
                <ul className="mt-1 space-y-1 text-sm text-slate-600 dark:text-slate-300">
                  {competitive.differentiationAngles.map((angle) => (
                    <li key={angle}>• {angle}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <EmptyState title="Run competitor analysis" description="Get creator overlap, content volume comparison, and strategic differentiation angles." />
          )}
        </div>
      ) : null}

      <SlideOver
        open={slideoverOpen}
        onClose={() => setSlideoverOpen(false)}
        title={actionMode === "campaign" ? "Convert To Campaign" : "Convert To Automation"}
        subtitle="Prefilled from selected strategy step"
        footer={
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-slate-500">{actionMessage ?? ""}</p>
            <div className="flex items-center gap-2">
              <Button variant="ghost" onClick={() => setSlideoverOpen(false)}>Close</Button>
              <Button onClick={submitAction} disabled={actionSubmitting}>{actionSubmitting ? "Creating..." : "Create"}</Button>
            </div>
          </div>
        }
      >
        <div className="space-y-3">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-500">Title</span>
            <input
              value={actionTitle}
              onChange={(event) => setActionTitle(event.target.value)}
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-magenta/40 focus:outline-none dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-100"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-500">Objective</span>
            <textarea
              value={actionObjective}
              onChange={(event) => setActionObjective(event.target.value)}
              className="min-h-28 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-magenta/40 focus:outline-none dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-100"
            />
          </label>
        </div>
      </SlideOver>
    </Card>
  );
}
