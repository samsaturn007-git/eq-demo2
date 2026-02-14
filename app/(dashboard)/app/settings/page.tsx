import { InsightCard } from "@/components/ai/InsightCard";
import { SettingsWorkspace } from "@/components/settings/SettingsWorkspace";
import { requireBusinessContextForPage } from "@/lib/page-context";
import { apiGet } from "@/lib/server-api";
import type { TeamMember, WorkspaceSettings } from "@/lib/types";

const DEFAULT_SETTINGS: WorkspaceSettings = {
  aiInboxAssist: true,
  payoutDoubleApproval: false,
  strategyAi: true,
  automationSuggestions: true,
  emailNotifications: true,
  slackNotifications: false,
  digestEmails: true
};

export default async function SettingsPage() {
  const { userId, businessId } = await requireBusinessContextForPage();

  const [settingsResult, membersResult] = await Promise.all([
    apiGet<{ settings: WorkspaceSettings }>("/api/settings"),
    apiGet<{ members: TeamMember[] }>("/api/team-members")
  ]);

  const settings = {
    ...DEFAULT_SETTINGS,
    ...(settingsResult.data?.settings ?? {})
  };

  const members = membersResult.data?.members ?? [];

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Workspace</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink">Workspace Settings</h2>
        <p className="mt-1 text-[13px] text-slate-500">Manage team, billing, integrations, API keys, and operational preferences.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InsightCard title="User" value={userId.slice(0, 8)} hint="Authenticated account context" />
        <InsightCard title="Business" value={businessId.slice(0, 8)} hint="Active tenant scope" />
        <InsightCard title="Mode" value="Configurable" hint={settingsResult.error ? `Fallback: ${settingsResult.error}` : "Workspace settings API"} />
        <InsightCard title="Team Members" value={String(members.length)} hint="Owner/Admin/Member access control" />
      </div>

      <SettingsWorkspace initialSettings={settings} teamMembers={members} />
    </section>
  );
}
