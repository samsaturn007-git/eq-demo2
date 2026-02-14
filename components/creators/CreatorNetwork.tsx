"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterBar } from "@/components/ui/FilterBar";
import { SlideOver } from "@/components/ui/SlideOver";
import { Tabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/ToastProvider";
import { formatCompactNumber, formatPercent } from "@/lib/formatting";
import type { Creator } from "@/lib/types";

type CreatorNetworkProps = {
  initialCreators: Creator[];
};

function equatorScore(creator: Creator) {
  const engagement = Math.min(Number(creator.engagement_rate ?? 0) / 0.12, 1);
  const risk = Math.max(0, 1 - Number(creator.fraud_risk_score ?? 0) / 0.3);
  const followerSignal = Math.min((creator.followers ?? 0) / 500_000, 1);
  const verification = creator.verified ? 1 : 0.65;
  const score = engagement * 42 + risk * 30 + followerSignal * 16 + verification * 12;
  return Math.round(score);
}

export function CreatorNetwork({ initialCreators }: CreatorNetworkProps) {
  const { notify } = useToast();
  const [view, setView] = useState("table");
  const [search, setSearch] = useState("");
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [engagementCap, setEngagementCap] = useState(0.15);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [lowRiskOnly, setLowRiskOnly] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const platformOptions = useMemo(() => {
    const set = new Set(initialCreators.map((creator) => creator.platform ?? "unknown"));
    return Array.from(set);
  }, [initialCreators]);

  const filteredCreators = useMemo(() => {
    return initialCreators
      .filter((creator) => {
        const inSearch = `${creator.handle ?? ""} ${creator.platform ?? ""}`.toLowerCase().includes(search.toLowerCase());
        const inPlatform = platforms.length === 0 || platforms.includes(creator.platform ?? "unknown");
        const inEngagement = Number(creator.engagement_rate ?? 0) <= engagementCap;
        const inVerified = !verifiedOnly || creator.verified;
        const inRisk = !lowRiskOnly || Number(creator.fraud_risk_score ?? 0) <= 0.1;

        return inSearch && inPlatform && inEngagement && inVerified && inRisk;
      })
      .sort((a, b) => Number(b.followers ?? 0) - Number(a.followers ?? 0));
  }, [engagementCap, initialCreators, lowRiskOnly, platforms, search, verifiedOnly]);

  const compareCreators = filteredCreators.filter((creator) => selectedIds.includes(creator.id));

  function togglePlatform(platform: string) {
    setPlatforms((prev) => (prev.includes(platform) ? prev.filter((item) => item !== platform) : [...prev, platform]));
  }

  function toggleCompare(id: string) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }

      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }

      return [...prev, id];
    });
  }

  function toggleFavorite(id: string) {
    const isFavorite = favoriteIds.includes(id);
    setFavoriteIds((prev) => (isFavorite ? prev.filter((item) => item !== id) : [...prev, id]));
    notify({
      tone: "info",
      title: isFavorite ? "Removed from favorites" : "Added to favorites",
      description: "Creator shortlists sync with campaign planning."
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Tabs
          value={view}
          onValueChange={setView}
          tabs={[
            { id: "table", label: "Table" },
            { id: "grid", label: "Grid" }
          ]}
        />

        <button
          type="button"
          disabled={compareCreators.length < 2}
          onClick={() => setCompareOpen(true)}
          className="rounded-lg bg-magenta px-3 py-2 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          Compare ({compareCreators.length})
        </button>
      </div>

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by handle or platform"
        chips={platformOptions.map((platform) => ({
          id: platform,
          label: platform,
          active: platforms.includes(platform)
        }))}
        onChipToggle={togglePlatform}
        bottomSlot={
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Max engagement</span>
            <input
              type="range"
              min={0.02}
              max={0.2}
              step={0.01}
              value={engagementCap}
              onChange={(event) => setEngagementCap(Number(event.target.value))}
            />
            <span>{formatPercent(engagementCap, 0)}</span>
            <button
              type="button"
              onClick={() => setLowRiskOnly((prev) => !prev)}
              className={`rounded-full border px-2 py-0.5 ${lowRiskOnly ? "border-magenta text-magenta" : "border-slate-200 text-slate-500"}`}
            >
              Low fraud risk
            </button>
            <button
              type="button"
              onClick={() => setVerifiedOnly((prev) => !prev)}
              className={`rounded-full border px-2 py-0.5 ${verifiedOnly ? "border-magenta text-magenta" : "border-slate-200 text-slate-500"}`}
            >
              Verified only
            </button>
          </div>
        }
      />

      {filteredCreators.length === 0 ? (
        <EmptyState title="No creators found" description="Adjust filters to expand your candidate list." />
      ) : null}

      {view === "table" && filteredCreators.length > 0 ? (
        <div className="eq-surface overflow-x-auto rounded-2xl p-0">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-white/10">
                <th className="px-4 py-3" />
                <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Creator</th>
                <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Platform</th>
                <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Followers</th>
                <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Engagement</th>
                <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Quality</th>
              </tr>
            </thead>
            <tbody>
              {filteredCreators.map((creator) => {
                const score = equatorScore(creator);
                const favorited = favoriteIds.includes(creator.id);

                return (
                  <tr key={creator.id} className="border-t border-slate-100/70 dark:border-white/5">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(creator.id)}
                        onChange={() => toggleCompare(creator.id)}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar label={creator.handle ?? creator.id.slice(0, 6)} size="md" accent={creator.verified} />
                        <div>
                          <Link href={`/app/creators/${creator.id}`} className="font-medium text-magenta hover:underline">
                            {creator.handle ?? "Unnamed"}
                          </Link>
                          <p className="text-[11px] text-slate-400">{creator.verified ? "Verified creator" : "Pending verification"}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleFavorite(creator.id)}
                          className={`ml-auto rounded-md border px-1.5 py-0.5 text-[10px] ${favorited ? "border-amber-300 text-amber-600" : "border-slate-200 text-slate-400"}`}
                        >
                          {favorited ? "Fav" : "Save"}
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3"><Badge variant="neutral">{creator.platform ?? "-"}</Badge></td>
                    <td className="px-4 py-3 font-medium">{formatCompactNumber(creator.followers ?? 0)}</td>
                    <td className="px-4 py-3">{formatPercent(Number(creator.engagement_rate ?? 0), 1)}</td>
                    <td className="space-y-1 px-4 py-3">
                      <Badge variant={score >= 80 ? "success" : score >= 65 ? "warning" : "danger"}>Equator Score {score}</Badge>
                      <p className="text-[11px] text-slate-400">Risk {(Number(creator.fraud_risk_score ?? 0) * 100).toFixed(0)}%</p>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}

      {view === "grid" && filteredCreators.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filteredCreators.map((creator) => {
            const score = equatorScore(creator);
            const favorited = favoriteIds.includes(creator.id);

            return (
              <div key={creator.id} className={`eq-surface rounded-xl p-3 ${creator.verified ? "border-amber-200/60 dark:border-amber-500/30" : ""}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <Avatar label={creator.handle ?? creator.id.slice(0, 6)} size="lg" accent={creator.verified} />
                    <div>
                      <Link href={`/app/creators/${creator.id}`} className="text-sm font-semibold text-magenta hover:underline">
                        {creator.handle ?? "Unnamed creator"}
                      </Link>
                      <p className="text-xs text-slate-500">{creator.platform ?? "-"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleFavorite(creator.id)}
                      className={`rounded-md border px-1.5 py-0.5 text-[10px] ${favorited ? "border-amber-300 text-amber-600" : "border-slate-200 text-slate-400"}`}
                    >
                      {favorited ? "Fav" : "Save"}
                    </button>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(creator.id)}
                      onChange={() => toggleCompare(creator.id)}
                    />
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <p className="text-slate-400">Followers</p>
                    <p className="font-medium text-slate-700 dark:text-slate-200">{formatCompactNumber(creator.followers ?? 0)}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">Engagement</p>
                    <p className="font-medium text-slate-700 dark:text-slate-200">{formatPercent(Number(creator.engagement_rate ?? 0), 1)}</p>
                  </div>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <Badge variant={score >= 80 ? "success" : score >= 65 ? "warning" : "danger"}>Equator Score {score}</Badge>
                  <span className="text-[11px] text-slate-400">Risk {(Number(creator.fraud_risk_score ?? 0) * 100).toFixed(0)}%</span>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      <SlideOver
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        title="Creator Compare"
        subtitle="Side-by-side evaluation"
      >
        {compareCreators.length < 2 ? (
          <EmptyState title="Select at least 2 creators" description="Use checkboxes to add creators for side-by-side comparison." />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {compareCreators.map((creator) => (
              <div key={creator.id} className="rounded-xl border border-slate-100 p-3 dark:border-white/10">
                <div className="flex items-center gap-2">
                  <Avatar label={creator.handle ?? creator.id.slice(0, 6)} size="md" accent={creator.verified} />
                  <p className="text-sm font-semibold text-ink dark:text-slate-100">{creator.handle}</p>
                </div>
                <p className="text-xs text-slate-500">{creator.platform}</p>
                <div className="mt-3 space-y-1 text-xs">
                  <p>Followers: {formatCompactNumber(creator.followers ?? 0)}</p>
                  <p>Engagement: {formatPercent(Number(creator.engagement_rate ?? 0), 1)}</p>
                  <p>Risk: {(Number(creator.fraud_risk_score ?? 0) * 100).toFixed(0)}%</p>
                  <p>Equator score: {equatorScore(creator)}</p>
                  <p>Verified: {creator.verified ? "Yes" : "No"}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </SlideOver>
    </div>
  );
}
