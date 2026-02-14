"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Modal } from "@/components/ui/Modal";
import { SlideOver } from "@/components/ui/SlideOver";
import { Tabs } from "@/components/ui/Tabs";
import { formatCurrency, formatPercent } from "@/lib/formatting";
import type { Campaign, Creator, Order } from "@/lib/types";
import { getAvatarImageUrl, getCreatorPortfolioImage } from "@/lib/visual-assets";

type CreatorDetailWorkspaceProps = {
  creator: Creator;
  campaigns: Campaign[];
  orders: Order[];
};

const PRESET_LISTS = ["Spring 2026 Shortlist", "Ambassadors", "High Conversion", "UGC Priority"];

export function CreatorDetailWorkspace({ creator, campaigns, orders }: CreatorDetailWorkspaceProps) {
  const [tab, setTab] = useState("profile");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [messageOpen, setMessageOpen] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState(campaigns[0]?.id ?? "");
  const [lists, setLists] = useState<string[]>([]);
  const [draftMessage, setDraftMessage] = useState(
    `Hi ${creator.handle ?? "there"}, we would love to invite you to our upcoming campaign. Your audience fit looks excellent for our current objective.`
  );

  const creatorOrders = useMemo(
    () => orders.filter((order) => order.attributed_creator_id === creator.id),
    [creator.id, orders]
  );

  const history = useMemo(() => {
    const map = new Map<string, { campaign: Campaign | undefined; revenue: number; orders: number; fitScore: number }>();

    for (const order of creatorOrders) {
      if (!order.campaign_id) continue;
      const existing = map.get(order.campaign_id) ?? {
        campaign: campaigns.find((campaign) => campaign.id === order.campaign_id),
        revenue: 0,
        orders: 0,
        fitScore: 0.72
      };

      existing.revenue += Number(order.total ?? 0);
      existing.orders += 1;
      map.set(order.campaign_id, existing);
    }

    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
  }, [campaigns, creatorOrders]);

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-ink dark:text-slate-100">Quick Actions</p>
          <p className="text-xs text-slate-500">Launch outreach and campaign workflows directly from this profile.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={() => setInviteOpen(true)}>Invite To Campaign</Button>
          <Button variant="secondary" onClick={() => setMessageOpen(true)}>Send Message</Button>
          <Button variant="secondary" onClick={() => setLists((prev) => (prev.includes("Ambassadors") ? prev : [...prev, "Ambassadors"]))}>Add To List</Button>
        </div>
      </Card>

      <Tabs
        value={tab}
        onValueChange={setTab}
        tabs={[
          { id: "profile", label: "Profile" },
          { id: "history", label: "Campaign History" },
          { id: "content", label: "Content Portfolio" },
          { id: "outreach", label: "Outreach" }
        ]}
      />

      {tab === "profile" ? (
        <Card className="space-y-3">
          <div className="overflow-hidden rounded-xl border border-slate-100 dark:border-white/10">
            <Image
              src={getCreatorPortfolioImage(creator.handle ?? creator.id, 0)}
              alt={`${creator.handle ?? "Creator"} portfolio cover`}
              width={1200}
              height={900}
              sizes="100vw"
              className="h-40 w-full object-cover"
            />
            <div className="flex items-center gap-3 border-t border-slate-100 bg-white/90 p-3 dark:border-white/10 dark:bg-white/[0.02]">
              <Avatar
                label={creator.handle ?? creator.id}
                size="lg"
                accent={creator.verified}
                src={getAvatarImageUrl(creator.handle ?? creator.id)}
              />
              <div>
                <p className="text-sm font-semibold text-ink dark:text-slate-100">{creator.handle ?? "Unnamed creator"}</p>
                <p className="text-xs text-slate-500">{creator.platform ?? "Unknown platform"} • {creator.location ?? "Unknown location"}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={creator.verified ? "success" : "warning"}>{creator.verified ? "Verified" : "Needs Review"}</Badge>
            <Badge variant="neutral">{creator.platform ?? "-"}</Badge>
            <Badge variant={Number(creator.fraud_risk_score ?? 0) <= 0.1 ? "success" : "warning"}>
              Risk {(Number(creator.fraud_risk_score ?? 0) * 100).toFixed(0)}%
            </Badge>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-lg border border-slate-100 p-3 dark:border-white/10">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Followers</p>
              <p className="mt-1 text-lg font-semibold text-ink dark:text-slate-100">{creator.followers?.toLocaleString() ?? "-"}</p>
            </div>
            <div className="rounded-lg border border-slate-100 p-3 dark:border-white/10">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Engagement</p>
              <p className="mt-1 text-lg font-semibold text-ink dark:text-slate-100">{formatPercent(Number(creator.engagement_rate ?? 0), 1)}</p>
            </div>
            <div className="rounded-lg border border-slate-100 p-3 dark:border-white/10">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Location</p>
              <p className="mt-1 text-lg font-semibold text-ink dark:text-slate-100">{creator.location ?? "-"}</p>
            </div>
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Saved Lists</p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {PRESET_LISTS.map((list) => (
                <button
                  key={list}
                  type="button"
                  onClick={() => setLists((prev) => (prev.includes(list) ? prev.filter((item) => item !== list) : [...prev, list]))}
                  className={`rounded-full border px-2.5 py-1 text-xs ${lists.includes(list) ? "border-magenta text-magenta" : "border-slate-200 text-slate-500"}`}
                >
                  {list}
                </button>
              ))}
            </div>
          </div>
        </Card>
      ) : null}

      {tab === "history" ? (
        <Card className="space-y-3">
          {history.length === 0 ? (
            <p className="text-sm text-slate-500">No attributed campaign history yet.</p>
          ) : (
            history.map((entry) => (
              <div key={entry.campaign?.id ?? Math.random()} className="rounded-lg border border-slate-100 p-3 dark:border-white/10">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link href={entry.campaign ? `/app/campaigns/${entry.campaign.id}` : "#"} className="text-sm font-semibold text-magenta hover:underline">
                    {entry.campaign?.name ?? "Unknown Campaign"}
                  </Link>
                  <Badge variant="info">Fit {(entry.fitScore * 100).toFixed(0)}%</Badge>
                </div>
                <div className="mt-2 grid gap-2 text-xs text-slate-500 md:grid-cols-3">
                  <p>Attributed revenue: {formatCurrency(entry.revenue)}</p>
                  <p>Orders: {entry.orders}</p>
                  <p>Status: {entry.campaign?.status ?? "n/a"}</p>
                </div>
              </div>
            ))
          )}
        </Card>
      ) : null}

      {tab === "content" ? (
        <div className="grid gap-3 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Card key={index} className="space-y-2">
              <Image
                src={getCreatorPortfolioImage(creator.handle ?? creator.id, index + 1)}
                alt={`Portfolio asset ${index + 1}`}
                width={1200}
                height={900}
                sizes="(max-width: 768px) 100vw, 50vw"
                className="h-32 w-full rounded-lg object-cover"
              />
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-ink dark:text-slate-100">Portfolio Asset #{index + 1}</p>
                <Badge variant={index % 2 === 0 ? "success" : "warning"}>{index % 2 === 0 ? "Approved" : "Revision"}</Badge>
              </div>
              <p className="text-xs text-slate-500">Engagement score {(72 + index * 5).toFixed(0)} / 100</p>
            </Card>
          ))}
        </div>
      ) : null}

      {tab === "outreach" ? (
        <Card className="space-y-3">
          <p className="text-sm font-semibold text-ink dark:text-slate-100">Outreach CRM</p>
          <div className="space-y-2">
            {[
              { ts: "2h ago", event: "AI draft prepared", status: "ready" },
              { ts: "1d ago", event: "Campaign invite sent", status: "sent" },
              { ts: "2d ago", event: "Response received", status: "replied" }
            ].map((item) => (
              <div key={item.event} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-xs dark:border-white/10">
                <p className="text-slate-600 dark:text-slate-300">{item.event}</p>
                <span className="text-slate-400">{item.ts}</span>
              </div>
            ))}
          </div>
          <textarea
            value={draftMessage}
            onChange={(event) => setDraftMessage(event.target.value)}
            className="min-h-28 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-magenta/40 focus:outline-none dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-100"
          />
          <Button>Save Outreach Draft</Button>
        </Card>
      ) : null}

      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite To Campaign"
        footer={<Button onClick={() => setInviteOpen(false)}>Send Invite</Button>}
      >
        <label className="block space-y-1">
          <span className="text-xs font-medium text-slate-500">Select Campaign</span>
          <select
            value={selectedCampaign}
            onChange={(event) => setSelectedCampaign(event.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-magenta/40 focus:outline-none dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-100"
          >
            {campaigns.map((campaign) => (
              <option key={campaign.id} value={campaign.id}>{campaign.name ?? campaign.id}</option>
            ))}
          </select>
        </label>
      </Modal>

      <SlideOver
        open={messageOpen}
        onClose={() => setMessageOpen(false)}
        title="Message Composer"
        subtitle="Draft and send creator outreach"
        footer={
          <div className="flex justify-end">
            <Button onClick={() => setMessageOpen(false)}>Send Message</Button>
          </div>
        }
      >
        <textarea
          value={draftMessage}
          onChange={(event) => setDraftMessage(event.target.value)}
          className="min-h-[220px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-magenta/40 focus:outline-none dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-100"
        />
        <p className="mt-2 text-xs text-slate-500">AI-suggested tone: professional, warm, and conversion-focused.</p>
      </SlideOver>
    </div>
  );
}
