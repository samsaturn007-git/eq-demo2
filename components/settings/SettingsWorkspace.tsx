"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Modal } from "@/components/ui/Modal";
import { Tabs } from "@/components/ui/Tabs";
import { ToggleSwitch } from "@/components/ui/ToggleSwitch";
import type { TeamMember, WorkspaceSettings } from "@/lib/types";

type SettingsWorkspaceProps = {
  initialSettings: WorkspaceSettings;
  teamMembers: TeamMember[];
};

function createApiKey() {
  return `eq_${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;
}

export function SettingsWorkspace({ initialSettings, teamMembers }: SettingsWorkspaceProps) {
  const [tab, setTab] = useState("general");
  const [settings, setSettings] = useState(initialSettings);
  const [saving, setSaving] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [keys, setKeys] = useState<string[]>([createApiKey().slice(0, 22)]);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"owner" | "admin" | "member">("member");

  async function updateSetting(key: keyof WorkspaceSettings, value: boolean) {
    const next = { ...settings, [key]: value };
    setSettings(next);
    setSaving(true);

    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [key]: value })
    }).catch(() => null);

    setSaving(false);
  }

  return (
    <div className="space-y-4">
      <Tabs
        value={tab}
        onValueChange={setTab}
        tabs={[
          { id: "general", label: "General" },
          { id: "team", label: "Team" },
          { id: "billing", label: "Billing" },
          { id: "integrations", label: "Integrations" },
          { id: "api", label: "API" }
        ]}
      />

      {tab === "general" ? (
        <Card className="space-y-2">
          <p className="text-sm font-semibold text-ink dark:text-slate-100">Feature & Notification Preferences</p>
          <ToggleSwitch checked={settings.aiInboxAssist} onCheckedChange={(value) => updateSetting("aiInboxAssist", value)} label="AI Assist in Inbox" description="Generate contextual support drafts and handoff suggestions." />
          <ToggleSwitch checked={settings.payoutDoubleApproval} onCheckedChange={(value) => updateSetting("payoutDoubleApproval", value)} label="Payout Double Approval" description="Require two approvals for large payout batches." />
          <ToggleSwitch checked={settings.strategyAi} onCheckedChange={(value) => updateSetting("strategyAi", value)} label="Strategy AI" description="Enable strategy generation and conversion workflows." />
          <ToggleSwitch checked={settings.automationSuggestions} onCheckedChange={(value) => updateSetting("automationSuggestions", value)} label="Automation Suggestions" description="Surface rule suggestions based on usage signals." />
          <ToggleSwitch checked={settings.emailNotifications} onCheckedChange={(value) => updateSetting("emailNotifications", value)} label="Email Notifications" description="Receive operational alerts by email." />
          <ToggleSwitch checked={settings.slackNotifications} onCheckedChange={(value) => updateSetting("slackNotifications", value)} label="Slack Notifications" description="Send high-priority alerts to Slack channels." />
          <ToggleSwitch checked={settings.digestEmails} onCheckedChange={(value) => updateSetting("digestEmails", value)} label="Digest Reports" description="Send daily summary digest to workspace members." />
          {saving ? <p className="text-xs text-slate-500">Saving preferences...</p> : null}
        </Card>
      ) : null}

      {tab === "team" ? (
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-ink dark:text-slate-100">Team Management</p>
            <Button size="sm" onClick={() => setInviteOpen(true)}>Invite Member</Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-white/10">
                  <th className="px-3 py-2 text-[11px] uppercase tracking-wider text-slate-400">Name</th>
                  <th className="px-3 py-2 text-[11px] uppercase tracking-wider text-slate-400">Email</th>
                  <th className="px-3 py-2 text-[11px] uppercase tracking-wider text-slate-400">Role</th>
                  <th className="px-3 py-2 text-[11px] uppercase tracking-wider text-slate-400">Status</th>
                </tr>
              </thead>
              <tbody>
                {teamMembers.map((member) => (
                  <tr key={member.id} className="border-t border-slate-100/70 dark:border-white/5">
                    <td className="px-3 py-2">{member.name}</td>
                    <td className="px-3 py-2">{member.email}</td>
                    <td className="px-3 py-2"><Badge variant="neutral">{member.role}</Badge></td>
                    <td className="px-3 py-2"><Badge variant={member.status === "active" ? "success" : "warning"}>{member.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : null}

      {tab === "billing" ? (
        <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr]">
          <Card className="space-y-3">
            <p className="text-sm font-semibold text-ink dark:text-slate-100">Plan & Usage</p>
            <div className="rounded-lg border border-slate-100 p-3 dark:border-white/10">
              <p className="text-xs text-slate-400">Current Plan</p>
              <p className="text-lg font-semibold text-ink dark:text-slate-100">Growth</p>
              <p className="text-xs text-slate-500">INR 32,999 / month</p>
            </div>

            <div className="space-y-2 text-xs">
              {[{ label: "Tracked Orders", value: 72, max: 100 }, { label: "Automations", value: 14, max: 20 }, { label: "Team Seats", value: 4, max: 8 }].map((item) => (
                <div key={item.label}>
                  <div className="mb-1 flex justify-between"><span className="text-slate-500">{item.label}</span><span className="text-slate-600 dark:text-slate-300">{item.value}/{item.max}</span></div>
                  <div className="h-1.5 rounded-full bg-slate-100 dark:bg-white/10"><div className="h-1.5 rounded-full bg-magenta" style={{ width: `${(item.value / item.max) * 100}%` }} /></div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="space-y-3">
            <p className="text-sm font-semibold text-ink dark:text-slate-100">Billing</p>
            <p className="text-xs text-slate-500">Payment method: UPI AutoPay •••• 4269</p>
            <p className="text-xs text-slate-500">Next invoice: Mar 1, 2026</p>
            <Button>Upgrade Plan</Button>
            <div className="space-y-1 text-xs text-slate-500">
              <p>Invoice #1028 • Feb 1, 2026 • Paid</p>
              <p>Invoice #1014 • Jan 1, 2026 • Paid</p>
            </div>
          </Card>
        </div>
      ) : null}

      {tab === "integrations" ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[
            { name: "Shopify", status: "connected" },
            { name: "Stripe", status: "connected" },
            { name: "Slack", status: "not connected" },
            { name: "Meta Ads", status: "not connected" },
            { name: "Google Analytics", status: "connected" },
            { name: "Klaviyo", status: "not connected" }
          ].map((integration) => (
            <Card key={integration.name} className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-ink dark:text-slate-100">{integration.name}</p>
                <Badge variant={integration.status === "connected" ? "success" : "neutral"}>{integration.status}</Badge>
              </div>
              <Button variant="secondary" size="sm">{integration.status === "connected" ? "Configure" : "Connect"}</Button>
            </Card>
          ))}
        </div>
      ) : null}

      {tab === "api" ? (
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-ink dark:text-slate-100">API Keys</p>
            <Button size="sm" onClick={() => setKeys((prev) => [...prev, createApiKey().slice(0, 22)])}>Generate Key</Button>
          </div>
          <div className="space-y-2">
            {keys.map((key) => (
              <div key={key} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-xs dark:border-white/10">
                <code className="text-slate-600 dark:text-slate-300">{key}...</code>
                <button type="button" className="text-rose-600" onClick={() => setKeys((prev) => prev.filter((item) => item !== key))}>Revoke</button>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite Team Member"
        footer={<Button onClick={() => setInviteOpen(false)}>Send Invite</Button>}
      >
        <div className="space-y-2">
          <input
            value={inviteEmail}
            onChange={(event) => setInviteEmail(event.target.value)}
            placeholder="name@company.com"
            className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
          />
          <select value={inviteRole} onChange={(event) => setInviteRole(event.target.value as "owner" | "admin" | "member")} className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm">
            <option value="owner">Owner</option>
            <option value="admin">Admin</option>
            <option value="member">Member</option>
          </select>
        </div>
      </Modal>
    </div>
  );
}
