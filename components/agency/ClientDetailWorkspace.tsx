"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DateRangePicker } from "@/components/ui/DateRangePicker";
import type { DemoAgencyClient } from "@/lib/demo-data";
import { formatCurrency, formatDateTime } from "@/lib/formatting";
import { getBrandLogoUrl } from "@/lib/visual-assets";

type ClientDetailWorkspaceProps = {
  client: DemoAgencyClient;
};

const REPORT_SECTIONS = ["Executive Summary", "Campaign Performance", "Creator ROI", "Financials", "Risks"];

export function ClientDetailWorkspace({ client }: ClientDetailWorkspaceProps) {
  const [selectedSections, setSelectedSections] = useState<string[]>(["Executive Summary", "Campaign Performance", "Financials"]);
  const [reportGenerated, setReportGenerated] = useState(false);

  const campaigns = useMemo(
    () => Array.from({ length: Math.max(2, client.campaignsLive) }).map((_, index) => ({
      id: `${client.id}-cmp-${index + 1}`,
      name: `${client.name} Campaign ${index + 1}`,
      roas: (1.9 + index * 0.4).toFixed(1),
      spend: 9000 + index * 3000
    })),
    [client]
  );

  return (
    <div className="space-y-4">
      <Card className="grid gap-3 md:grid-cols-3">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-slate-400">Client</p>
          <div className="mt-1 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-white dark:border-white/10 dark:bg-white/5">
              <Image
                src={getBrandLogoUrl(client.name)}
                alt={`${client.name} logo`}
                width={32}
                height={32}
                sizes="32px"
                className="h-full w-full object-contain"
              />
            </div>
            <p className="text-lg font-semibold text-ink dark:text-slate-100">{client.name}</p>
          </div>
          <p className="text-xs text-slate-500">{client.vertical}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wider text-slate-400">MRR</p>
          <p className="text-lg font-semibold text-ink dark:text-slate-100">{formatCurrency(client.mrr)}</p>
          <p className="text-xs text-slate-500">Last sync {formatDateTime(client.lastSyncAt)}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wider text-slate-400">Health</p>
          <Badge variant={client.health === "strong" ? "success" : client.health === "watch" ? "warning" : "danger"}>{client.health}</Badge>
          <p className="mt-1 text-xs text-slate-500">{client.campaignsLive} active campaigns</p>
        </div>
      </Card>

      <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr]">
        <Card className="space-y-3">
          <p className="text-sm font-semibold text-ink dark:text-slate-100">Campaign Portfolio</p>
          <div className="space-y-2">
            {campaigns.map((campaign) => (
              <div key={campaign.id} className="rounded-lg border border-slate-100 p-3 dark:border-white/10">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{campaign.name}</p>
                  <Badge variant={Number(campaign.roas) >= 2.5 ? "success" : "warning"}>ROAS {campaign.roas}x</Badge>
                </div>
                <p className="mt-1 text-xs text-slate-500">Spend {formatCurrency(campaign.spend)}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-3">
          <p className="text-sm font-semibold text-ink dark:text-slate-100">Activity Timeline</p>
          <div className="space-y-2">
            {[
              "Weekly report delivered",
              "2 new creators invited",
              "Budget pacing check completed",
              "Support SLA escalations reduced"
            ].map((item, index) => (
              <div key={item} className="flex items-start gap-2">
                <span className="mt-1 h-2 w-2 rounded-full bg-magenta" />
                <div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{item}</p>
                  <p className="text-[10px] text-slate-400">{index + 1}d ago</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-ink dark:text-slate-100">Client Reporting</p>
          <DateRangePicker fromKey="report_from" toKey="report_to" defaultDays={30} />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {REPORT_SECTIONS.map((section) => (
            <button
              key={section}
              type="button"
              onClick={() =>
                setSelectedSections((prev) =>
                  prev.includes(section) ? prev.filter((item) => item !== section) : [...prev, section]
                )
              }
              className={`rounded-full border px-3 py-1 text-xs ${selectedSections.includes(section) ? "border-magenta text-magenta" : "border-slate-200 text-slate-500"}`}
            >
              {section}
            </button>
          ))}
        </div>

        <div className="flex justify-end">
          <Button onClick={() => setReportGenerated(true)}>Generate Report</Button>
        </div>

        {reportGenerated ? (
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
            <p className="text-sm font-semibold text-ink dark:text-slate-100">PDF Preview: {client.name}</p>
            <p className="mt-1 text-xs text-slate-500">Sections: {selectedSections.join(", ")}</p>
            <div className="mt-3 space-y-1 text-xs text-slate-600 dark:text-slate-300">
              <p>Revenue trend: stable with upside in campaign cohort B.</p>
              <p>Creator ROI: top quartile contributes 62% of attributable revenue.</p>
              <p>Risk summary: monitor payout holds and two low-performing workflows.</p>
            </div>
          </div>
        ) : null}
      </Card>
    </div>
  );
}
