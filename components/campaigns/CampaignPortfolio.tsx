"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterBar } from "@/components/ui/FilterBar";
import { Tabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/ToastProvider";
import { formatCurrency, formatDate, formatPercent } from "@/lib/formatting";
import type { Campaign, CampaignStatus } from "@/lib/types";

type CampaignPortfolioProps = {
  initialCampaigns: Campaign[];
};

const STATUS_OPTIONS: CampaignStatus[] = ["draft", "recruiting", "live", "paused", "completed"];

function estimatedPacing(campaign: Campaign) {
  const budget = Number(campaign.budget ?? 0);
  const base = campaign.status === "live" ? 0.72 : campaign.status === "paused" ? 0.46 : campaign.status === "completed" ? 1 : 0.28;
  const spend = budget * base;
  const utilization = budget > 0 ? spend / budget : 0;

  const start = campaign.start_at ? new Date(campaign.start_at) : null;
  const end = campaign.end_at ? new Date(campaign.end_at) : null;
  const now = new Date();

  let expected = 0.5;

  if (start && end && end > start) {
    const elapsed = Math.min(Math.max(now.getTime() - start.getTime(), 0), end.getTime() - start.getTime());
    expected = (elapsed / (end.getTime() - start.getTime())) || 0.5;
  }

  const delta = utilization - expected;

  if (delta > 0.15) {
    return { label: "Fast Spend", variant: "warning" as const, utilization };
  }

  if (delta < -0.15) {
    return { label: "Slow Spend", variant: "danger" as const, utilization };
  }

  return { label: "On Track", variant: "success" as const, utilization };
}

function pseudoCreators(campaign: Campaign) {
  const seed = (campaign.name ?? campaign.id).replace(/[^a-zA-Z]/g, "").slice(0, 6).toLowerCase();
  const base = seed || "crew";

  return [`@${base}.maya`, `@${base}.liv`, `@${base}.zoe`];
}

function downloadCsv(rows: Campaign[]) {
  const headers = ["id", "name", "status", "budget", "commission_rate", "start_at", "end_at"];
  const lines = rows.map((row) =>
    [
      row.id,
      row.name ?? "",
      row.status,
      Number(row.budget ?? 0).toString(),
      Number(row.commission_rate ?? 0).toString(),
      row.start_at ?? "",
      row.end_at ?? ""
    ]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(",")
  );

  const csv = [headers.join(","), ...lines].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `campaigns-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function CampaignPortfolio({ initialCampaigns }: CampaignPortfolioProps) {
  const [campaigns, setCampaigns] = useState(initialCampaigns);
  const { notify } = useToast();
  const [view, setView] = useState("table");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("updated_desc");
  const [activeStatuses, setActiveStatuses] = useState<CampaignStatus[]>([]);
  const [budgetCap, setBudgetCap] = useState(() => Math.max(20000, ...initialCampaigns.map((c) => Number(c.budget ?? 0))));
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkLoading, setBulkLoading] = useState(false);

  const filteredCampaigns = useMemo(() => {
    let rows = campaigns.filter((campaign) => {
      const inSearch = `${campaign.name ?? ""} ${campaign.objective ?? ""}`.toLowerCase().includes(search.toLowerCase());
      const inStatus = activeStatuses.length === 0 || activeStatuses.includes(campaign.status);
      const inBudget = Number(campaign.budget ?? 0) <= budgetCap;
      return inSearch && inStatus && inBudget;
    });

    rows = [...rows].sort((a, b) => {
      if (sort === "budget_desc") return Number(b.budget ?? 0) - Number(a.budget ?? 0);
      if (sort === "budget_asc") return Number(a.budget ?? 0) - Number(b.budget ?? 0);
      if (sort === "name") return String(a.name ?? "").localeCompare(String(b.name ?? ""));
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    });

    return rows;
  }, [activeStatuses, budgetCap, campaigns, search, sort]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const allVisibleSelected = filteredCampaigns.length > 0 && filteredCampaigns.every((campaign) => selectedSet.has(campaign.id));

  async function updateStatus(campaignId: string, status: CampaignStatus, silent = false) {
    const response = await fetch(`/api/campaigns/${campaignId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });

    if (!response.ok) {
      if (!silent) {
        notify({
          tone: "error",
          title: "Campaign update failed",
          description: "The status change was not saved."
        });
      }
      return;
    }

    setCampaigns((prev) => prev.map((campaign) => (campaign.id === campaignId ? { ...campaign, status, updated_at: new Date().toISOString() } : campaign)));
    if (!silent) {
      notify({
        tone: "success",
        title: `Campaign moved to ${status}`,
        description: "Portfolio view updated."
      });
    }
  }

  async function runBulk(action: "paused" | "live") {
    const targetIds = selectedIds;

    if (targetIds.length === 0) {
      return;
    }

    setBulkLoading(true);
    await Promise.all(targetIds.map((id) => updateStatus(id, action, true)));
    setBulkLoading(false);
    setSelectedIds([]);

    notify({
      tone: "success",
      title: `${targetIds.length} campaigns updated`,
      description: `Bulk action applied: ${action}.`
    });
  }

  function toggleStatus(status: CampaignStatus) {
    setActiveStatuses((prev) =>
      prev.includes(status) ? prev.filter((item) => item !== status) : [...prev, status]
    );
  }

  function toggleSelection(campaignId: string) {
    setSelectedIds((prev) => (prev.includes(campaignId) ? prev.filter((id) => id !== campaignId) : [...prev, campaignId]));
  }

  return (
    <div className="space-y-4">
      <Tabs
        value={view}
        onValueChange={setView}
        tabs={[
          { id: "table", label: "Table" },
          { id: "kanban", label: "Kanban" },
          { id: "calendar", label: "Calendar" }
        ]}
      />

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search campaigns by name or objective"
        chips={STATUS_OPTIONS.map((status) => ({
          id: status,
          label: status,
          active: activeStatuses.includes(status)
        }))}
        onChipToggle={(id) => toggleStatus(id as CampaignStatus)}
        sort={sort}
        sortOptions={[
          { value: "updated_desc", label: "Recently Updated" },
          { value: "budget_desc", label: "Budget: High to Low" },
          { value: "budget_asc", label: "Budget: Low to High" },
          { value: "name", label: "Name" }
        ]}
        onSortChange={setSort}
        bottomSlot={
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Budget cap</span>
            <input
              type="range"
              min={0}
              max={Math.max(20000, ...campaigns.map((campaign) => Number(campaign.budget ?? 0)))}
              value={budgetCap}
              onChange={(event) => setBudgetCap(Number(event.target.value))}
            />
            <span className="font-medium text-slate-700 dark:text-slate-200">{formatCurrency(budgetCap)}</span>
          </div>
        }
      />

      {selectedIds.length > 0 ? (
        <div className="sticky top-16 z-10 flex items-center justify-between gap-3 rounded-xl border border-magenta/20 bg-magenta/8 px-3 py-2 backdrop-blur dark:bg-magenta/10">
          <p className="text-sm text-slate-700 dark:text-slate-200">{selectedIds.length} selected</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={bulkLoading}
              onClick={() => runBulk("paused")}
              className="rounded-md border border-slate-200 px-2.5 py-1 text-xs text-slate-600 hover:border-magenta/30 hover:text-magenta disabled:opacity-50 dark:border-white/10 dark:text-slate-300"
            >
              Pause
            </button>
            <button
              type="button"
              disabled={bulkLoading}
              onClick={() => runBulk("live")}
              className="rounded-md border border-slate-200 px-2.5 py-1 text-xs text-slate-600 hover:border-magenta/30 hover:text-magenta disabled:opacity-50 dark:border-white/10 dark:text-slate-300"
            >
              Resume
            </button>
            <button
              type="button"
              onClick={() => {
                const rows = filteredCampaigns.filter((campaign) => selectedSet.has(campaign.id));
                downloadCsv(rows);
                notify({
                  tone: "info",
                  title: "Campaign CSV exported",
                  description: `${rows.length} rows downloaded.`
                });
              }}
              className="rounded-md bg-magenta px-2.5 py-1 text-xs font-medium text-white"
            >
              Export CSV
            </button>
          </div>
        </div>
      ) : null}

      {filteredCampaigns.length === 0 ? (
        <EmptyState
          title="No campaigns match filters"
          description="Adjust search, status chips, or budget range to broaden results."
        />
      ) : null}

      {view === "table" && filteredCampaigns.length > 0 ? (
        <div className="eq-surface overflow-x-auto rounded-2xl p-0">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-white/10">
                <th className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={() =>
                      setSelectedIds(allVisibleSelected ? [] : filteredCampaigns.map((campaign) => campaign.id))
                    }
                  />
                </th>
                <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Campaign</th>
                <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Status</th>
                <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Budget</th>
                <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Pacing</th>
                <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Commission</th>
                <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Timeline</th>
                <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCampaigns.map((campaign) => {
                const pacing = estimatedPacing(campaign);
                const creators = pseudoCreators(campaign);

                return (
                  <tr key={campaign.id} className="border-t border-slate-100/70 dark:border-white/5">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedSet.has(campaign.id)}
                        onChange={() => toggleSelection(campaign.id)}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/app/campaigns/${campaign.id}`} className="font-medium text-magenta hover:underline">
                        {campaign.name ?? "Untitled campaign"}
                      </Link>
                      <p className="max-w-md truncate text-xs text-slate-500">{campaign.objective ?? "No objective"}</p>
                      <div className="mt-1.5 flex items-center gap-1">
                        {creators.map((handle, index) => (
                          <Avatar
                            key={handle}
                            label={handle}
                            size="sm"
                            accent={index === 0}
                            className={`${index > 0 ? "-ml-1.5" : ""} ring-2 ring-white dark:ring-[#0f1018]`}
                          />
                        ))}
                        <span className="ml-1 text-[10px] text-slate-400">{creators.length} creators</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={campaign.status === "live" ? "success" : campaign.status === "paused" ? "warning" : "neutral"}>
                        <span className="inline-flex items-center gap-1.5 capitalize">
                          {campaign.status === "live" ? <span className="eq-status-dot bg-emerald-500" /> : null}
                          <span>{campaign.status}</span>
                        </span>
                      </Badge>
                    </td>
                    <td className="px-4 py-3 font-medium">{formatCurrency(Number(campaign.budget ?? 0))}</td>
                    <td className="px-4 py-3">
                      <Badge variant={pacing.variant}>{pacing.label}</Badge>
                      <div className="mt-1.5 h-1.5 w-24 rounded-full bg-slate-100 dark:bg-white/10">
                        <div className="h-1.5 rounded-full bg-magenta/75" style={{ width: `${Math.max(6, Math.min(pacing.utilization * 100, 100))}%` }} />
                      </div>
                    </td>
                    <td className="px-4 py-3">{formatPercent(Number(campaign.commission_rate ?? 0), 0)}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDate(campaign.start_at)} to {formatDate(campaign.end_at)}
                    </td>
                    <td className="px-4 py-3">
                      <DropdownMenu
                        label="..."
                        items={[
                          { id: "pause", label: "Pause", onSelect: () => updateStatus(campaign.id, "paused") },
                          { id: "resume", label: "Resume", onSelect: () => updateStatus(campaign.id, "live") },
                          { id: "complete", label: "Mark Complete", onSelect: () => updateStatus(campaign.id, "completed") }
                        ]}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}

      {view === "kanban" && filteredCampaigns.length > 0 ? (
        <div className="grid gap-3 lg:grid-cols-5">
          {STATUS_OPTIONS.map((status) => (
            <div key={status} className="eq-surface rounded-xl p-3">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{status}</p>
                <Badge variant="neutral">{filteredCampaigns.filter((campaign) => campaign.status === status).length}</Badge>
              </div>
              <div className="space-y-2">
                {filteredCampaigns
                  .filter((campaign) => campaign.status === status)
                  .map((campaign) => {
                    const pacing = estimatedPacing(campaign);
                    const creators = pseudoCreators(campaign);

                    return (
                      <Link key={campaign.id} href={`/app/campaigns/${campaign.id}`} className="block rounded-lg border border-slate-100 p-2.5 transition hover:border-magenta/20 dark:border-white/10">
                        <p className="text-sm font-medium text-ink dark:text-slate-100">{campaign.name ?? "Untitled"}</p>
                        <p className="mt-0.5 text-xs text-slate-500">{formatCurrency(Number(campaign.budget ?? 0))}</p>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <div className="flex items-center">
                            {creators.map((handle, index) => (
                              <Avatar
                                key={handle}
                                label={handle}
                                size="sm"
                                accent={index === 0}
                                className={`${index > 0 ? "-ml-1.5" : ""} ring-2 ring-white dark:ring-[#0f1018]`}
                              />
                            ))}
                          </div>
                          <Badge variant={pacing.variant}>{pacing.label}</Badge>
                        </div>
                      </Link>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {view === "calendar" && filteredCampaigns.length > 0 ? (
        <div className="eq-surface rounded-2xl p-4">
          <p className="mb-3 text-sm font-semibold text-ink dark:text-slate-100">Campaign Calendar</p>
          <div className="space-y-2">
            {filteredCampaigns.map((campaign) => (
              <div key={campaign.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 p-3 dark:border-white/10">
                <div>
                  <Link href={`/app/campaigns/${campaign.id}`} className="text-sm font-medium text-magenta hover:underline">
                    {campaign.name ?? "Untitled campaign"}
                  </Link>
                  <p className="text-xs text-slate-500">{formatDate(campaign.start_at)} to {formatDate(campaign.end_at)}</p>
                </div>
                <Badge variant={campaign.status === "live" ? "success" : campaign.status === "paused" ? "warning" : "neutral"}>
                  <span className="inline-flex items-center gap-1.5 capitalize">
                    {campaign.status === "live" ? <span className="eq-status-dot bg-emerald-500" /> : null}
                    <span>{campaign.status}</span>
                  </span>
                </Badge>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
