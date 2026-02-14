"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/button";
import { FilterBar } from "@/components/ui/FilterBar";
import { SlideOver } from "@/components/ui/SlideOver";
import { Tabs } from "@/components/ui/Tabs";
import type { Campaign, Creator } from "@/lib/types";
import { getContentImage } from "@/lib/visual-assets";

type ContentLibraryProps = {
  campaigns: Campaign[];
  creators: Creator[];
};

type ContentItem = {
  id: string;
  title: string;
  campaignId: string;
  creatorId: string;
  platform: string;
  status: "approved" | "revision" | "pending";
  engagement: number;
  quality: number;
  publishedAt: string;
};

function makeContent(campaigns: Campaign[], creators: Creator[]): ContentItem[] {
  const rows: ContentItem[] = [];

  for (let index = 0; index < 24; index += 1) {
    const campaign = campaigns[index % Math.max(campaigns.length, 1)];
    const creator = creators[index % Math.max(creators.length, 1)];
    const date = new Date();
    date.setUTCDate(date.getUTCDate() - index);

    rows.push({
      id: `content-${index + 1}`,
      title: `Asset ${index + 1}`,
      campaignId: campaign?.id ?? "unassigned",
      creatorId: creator?.id ?? "unknown",
      platform: creator?.platform ?? "instagram",
      status: (index % 3 === 0 ? "approved" : index % 3 === 1 ? "revision" : "pending") as "approved" | "revision" | "pending",
      engagement: Math.floor(9000 + index * 620),
      quality: 68 + (index % 5) * 6,
      publishedAt: date.toISOString()
    });
  }

  return rows;
}

export function ContentLibrary({ campaigns, creators }: ContentLibraryProps) {
  const [items, setItems] = useState(() => makeContent(campaigns, creators));
  const [view, setView] = useState("grid");
  const [search, setSearch] = useState("");
  const [statusFilters, setStatusFilters] = useState<string[]>([]);
  const [detailId, setDetailId] = useState<string | null>(null);

  const campaignMap = useMemo(() => new Map(campaigns.map((campaign) => [campaign.id, campaign])), [campaigns]);
  const creatorMap = useMemo(() => new Map(creators.map((creator) => [creator.id, creator])), [creators]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const campaignName = campaignMap.get(item.campaignId)?.name ?? "";
      const creatorName = creatorMap.get(item.creatorId)?.handle ?? "";
      const inSearch = `${item.title} ${campaignName} ${creatorName}`.toLowerCase().includes(search.toLowerCase());
      const inStatus = statusFilters.length === 0 || statusFilters.includes(item.status);
      return inSearch && inStatus;
    });
  }, [campaignMap, creatorMap, items, search, statusFilters]);

  const detail = detailId ? items.find((item) => item.id === detailId) ?? null : null;

  return (
    <div className="space-y-4">
      <Tabs
        value={view}
        onValueChange={setView}
        tabs={[
          { id: "grid", label: "Grid" },
          { id: "table", label: "Table" },
          { id: "calendar", label: "Calendar" }
        ]}
      />

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search content by campaign, creator, title"
        chips={[
          { id: "approved", label: "Approved", active: statusFilters.includes("approved") },
          { id: "revision", label: "Needs Revisions", active: statusFilters.includes("revision") },
          { id: "pending", label: "Pending", active: statusFilters.includes("pending") }
        ]}
        onChipToggle={(id) =>
          setStatusFilters((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
        }
      />

      {view === "grid" ? (
        <div className="columns-1 gap-3 sm:columns-2 xl:columns-3">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setDetailId(item.id)}
              className="mb-3 w-full break-inside-avoid rounded-xl border border-slate-100 bg-white p-3 text-left shadow-sm transition hover:border-magenta/20 dark:border-white/10 dark:bg-white/[0.03]"
            >
              <Image
                src={getContentImage(item.id)}
                alt={`${item.title} preview`}
                width={1200}
                height={900}
                sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                className="h-40 w-full rounded-lg object-cover"
              />
              <p className="mt-2 text-sm font-semibold text-ink dark:text-slate-100">{item.title}</p>
              <p className="text-xs text-slate-500">{creatorMap.get(item.creatorId)?.handle ?? "Unknown"} • {campaignMap.get(item.campaignId)?.name ?? "Unassigned"}</p>
              <div className="mt-2 flex items-center justify-between">
                <Badge variant={item.status === "approved" ? "success" : item.status === "revision" ? "warning" : "info"}>{item.status}</Badge>
                <span className="text-xs text-slate-500">Q {item.quality}</span>
              </div>
            </button>
          ))}
        </div>
      ) : null}

      {view === "table" ? (
        <div className="eq-surface overflow-x-auto rounded-2xl p-0">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-white/10">
                <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Preview</th>
                <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Title</th>
                <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Campaign</th>
                <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Creator</th>
                <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Platform</th>
                <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Engagement</th>
                <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id} className="cursor-pointer border-t border-slate-100/70 dark:border-white/5" onClick={() => setDetailId(item.id)}>
                  <td className="px-4 py-3">
                    <Image
                      src={getContentImage(item.id, 2)}
                      alt={`${item.title} thumbnail`}
                      width={64}
                      height={36}
                      sizes="64px"
                      className="h-9 w-16 rounded object-cover"
                    />
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-700 dark:text-slate-200">{item.title}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{campaignMap.get(item.campaignId)?.name ?? "-"}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{creatorMap.get(item.creatorId)?.handle ?? "-"}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{item.platform}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{item.engagement.toLocaleString()}</td>
                  <td className="px-4 py-3"><Badge variant={item.status === "approved" ? "success" : item.status === "revision" ? "warning" : "info"}>{item.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {view === "calendar" ? (
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 28 }).map((_, index) => {
            const dayItem = filtered[index];
            return (
              <div key={index} className="min-h-24 rounded-lg border border-slate-100 p-2 dark:border-white/10">
                <p className="text-[10px] text-slate-400">Day {index + 1}</p>
                {dayItem ? (
                  <div className="mt-1 space-y-1">
                    <p className="text-xs text-slate-600 dark:text-slate-300">{dayItem.title}</p>
                    <Badge variant={dayItem.status === "approved" ? "success" : dayItem.status === "revision" ? "warning" : "info"}>{dayItem.status}</Badge>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}

      <SlideOver
        open={Boolean(detail)}
        onClose={() => setDetailId(null)}
        title={detail?.title ?? "Content Detail"}
        subtitle="Preview, metrics, and approval workflow"
      >
        {detail ? (
          <div className="space-y-3">
            <Image
              src={getContentImage(detail.id, 1)}
              alt={`${detail.title} full preview`}
              width={1200}
              height={900}
              sizes="(max-width: 768px) 100vw, 50vw"
              className="h-64 w-full rounded-lg object-cover"
            />
            <p className="text-sm text-slate-600 dark:text-slate-300">Creator: {creatorMap.get(detail.creatorId)?.handle ?? "Unknown"}</p>
            <p className="text-sm text-slate-600 dark:text-slate-300">Campaign: {campaignMap.get(detail.campaignId)?.name ?? "Unknown"}</p>
            <p className="text-sm text-slate-600 dark:text-slate-300">Engagement: {detail.engagement.toLocaleString()} • AI Quality {detail.quality}/100</p>
            <div className="flex items-center gap-2">
              <Button size="sm" onClick={() => setItems((prev) => prev.map((item) => item.id === detail.id ? { ...item, status: "approved" } : item))}>Approve</Button>
              <Button size="sm" variant="secondary" onClick={() => setItems((prev) => prev.map((item) => item.id === detail.id ? { ...item, status: "revision" } : item))}>Request Revisions</Button>
              <Button size="sm" variant="secondary" onClick={() => setItems((prev) => prev.map((item) => item.id === detail.id ? { ...item, status: "pending" } : item))}>Reject</Button>
            </div>
          </div>
        ) : null}
      </SlideOver>
    </div>
  );
}
