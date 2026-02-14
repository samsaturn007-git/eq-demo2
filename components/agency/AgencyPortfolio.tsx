"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/Modal";
import { Stepper } from "@/components/ui/Stepper";
import { useToast } from "@/components/ui/ToastProvider";
import type { DemoAgencyClient } from "@/lib/demo-data";
import { formatCurrency, formatDateTime } from "@/lib/formatting";
import { getBrandLogoUrl } from "@/lib/visual-assets";

type AgencyPortfolioProps = {
  clients: DemoAgencyClient[];
};

function trendIndicator(index: number) {
  const cycle = ["up", "flat", "down"] as const;
  return cycle[index % cycle.length];
}

export function AgencyPortfolio({ clients }: AgencyPortfolioProps) {
  const { notify } = useToast();
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [step, setStep] = useState(0);

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button variant="secondary" onClick={() => setOnboardingOpen(true)}>Client Onboarding Wizard</Button>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {clients.map((client, index) => {
          const trend = trendIndicator(index);
          return (
            <Link key={client.id} href={`/app/agency/${client.id}`} className={`eq-surface rounded-xl p-4 transition hover:border-magenta/20 hover:bg-magenta/5 ${client.mrr >= 10000 ? "border-magenta/25" : ""}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-white dark:border-white/10 dark:bg-white/5">
                    <Image
                      src={getBrandLogoUrl(client.name)}
                      alt={`${client.name} logo`}
                      width={36}
                      height={36}
                      sizes="36px"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <p className="text-sm font-semibold text-ink dark:text-slate-100">{client.name}</p>
                </div>
                <Badge variant={client.health === "strong" ? "success" : client.health === "watch" ? "warning" : "danger"}>
                  <span className="inline-flex items-center gap-1.5 capitalize">
                    {client.health === "risk" ? <span className="eq-status-dot bg-rose-500" /> : null}
                    <span>{client.health}</span>
                  </span>
                </Badge>
              </div>
              <p className="mt-1 text-xs text-slate-500">{client.vertical}</p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <p className="text-slate-400">MRR</p>
                  <p className="font-medium text-slate-700 dark:text-slate-200">{formatCurrency(client.mrr)}</p>
                </div>
                <div>
                  <p className="text-slate-400">Live campaigns</p>
                  <p className="font-medium text-slate-700 dark:text-slate-200">{client.campaignsLive}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="text-slate-500">Last sync {formatDateTime(client.lastSyncAt)}</span>
                <span className={`font-medium ${trend === "up" ? "text-emerald-600" : trend === "down" ? "text-rose-600" : "text-slate-500"}`}>
                  {trend === "up" ? "↑" : trend === "down" ? "↓" : "→"}
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      <Modal
        open={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
        title="Client Onboarding"
        footer={
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => setStep((prev) => Math.max(prev - 1, 0))}>Back</Button>
            {step < 2 ? (
              <Button onClick={() => setStep((prev) => Math.min(prev + 1, 2))}>Continue</Button>
            ) : (
              <Button
                onClick={() => {
                  setOnboardingOpen(false);
                  setStep(0);
                  notify({
                    tone: "success",
                    title: "Client onboarding completed",
                    description: "Workspace and baseline metrics initialized."
                  });
                }}
              >
                Finish Setup
              </Button>
            )}
          </div>
        }
      >
        <div className="space-y-3">
          <Stepper
            steps={[
              { id: "info", label: "Info" },
              { id: "sources", label: "Data Sources" },
              { id: "baseline", label: "Baseline Setup" }
            ]}
            currentStep={step}
          />

          {step === 0 ? (
            <div className="grid gap-2">
              <input placeholder="Client name" className="rounded-md border border-slate-200 px-3 py-2 text-sm" />
              <input placeholder="Primary contact email" className="rounded-md border border-slate-200 px-3 py-2 text-sm" />
            </div>
          ) : null}

          {step === 1 ? (
            <div className="space-y-2 text-sm text-slate-600">
              <label className="flex items-center gap-2"><input type="checkbox" defaultChecked /> Shopify</label>
              <label className="flex items-center gap-2"><input type="checkbox" defaultChecked /> Stripe</label>
              <label className="flex items-center gap-2"><input type="checkbox" /> Meta Ads</label>
              <label className="flex items-center gap-2"><input type="checkbox" /> Slack</label>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-2 text-sm text-slate-600">
              <p>Set launch baseline metrics:</p>
              <input placeholder="Target monthly revenue" className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm" />
              <input placeholder="Target margin %" className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm" />
            </div>
          ) : null}
        </div>
      </Modal>
    </div>
  );
}
