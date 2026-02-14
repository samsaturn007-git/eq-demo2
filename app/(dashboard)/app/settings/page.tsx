import { InsightCard } from "@/components/ai/InsightCard";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/card";
import { requireBusinessContextForPage } from "@/lib/page-context";

export default async function SettingsPage() {
  const { userId, businessId } = await requireBusinessContextForPage();

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Workspace</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink">Workspace Settings</h2>
        <p className="mt-1 text-[13px] text-slate-500">Identity, environment mode, and operating preferences.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InsightCard title="User" value={userId.slice(0, 8)} hint="Authenticated account context." />
        <InsightCard title="Business" value={businessId.slice(0, 8)} hint="Active tenant scope." />
        <InsightCard title="Mode" value="Hybrid Data" hint="Live tables + smart mock fallback." />
        <InsightCard title="Region" value="US" hint="Locale-ready date and currency formatting." />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="space-y-2">
          <p className="text-sm font-semibold text-ink">Feature Toggles</p>
          {[
            { label: "AI Assist in Inbox", status: "Enabled", variant: "success" as const, desc: "AI generates draft replies for support threads." },
            { label: "Demo Data Fallback", status: "Enabled", variant: "info" as const, desc: "Mock data fills in when live queries return empty." },
            { label: "Payout Double-Approval", status: "Optional", variant: "warning" as const, desc: "Require two approvals for payouts above threshold." },
            { label: "Strategy AI", status: "Enabled", variant: "success" as const, desc: "AI-powered strategy plan generation from goals." },
            { label: "Automation Suggestions", status: "Enabled", variant: "success" as const, desc: "AI recommends automation rules based on patterns." }
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2.5 dark:border-white/5">
              <div>
                <p className="text-[13px] font-medium text-slate-700 dark:text-slate-300">{item.label}</p>
                <p className="text-[11px] text-slate-500">{item.desc}</p>
              </div>
              <Badge variant={item.variant}>{item.status}</Badge>
            </div>
          ))}
        </Card>

        <div className="space-y-4">
          <Card className="space-y-2">
            <p className="text-sm font-semibold text-ink">Environment</p>
            {[
              { label: "API Mode", value: "Hybrid (Live + Demo)" },
              { label: "Database", value: "Supabase (PostgreSQL)" },
              { label: "Authentication", value: "Supabase Auth (Email/Password)" },
              { label: "Multi-tenancy", value: "Business context via cookie" },
              { label: "Timezone", value: "UTC (server-side)" }
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 dark:border-white/5">
                <p className="text-[12px] text-slate-500">{item.label}</p>
                <p className="text-[12px] font-medium text-slate-700 dark:text-slate-300">{item.value}</p>
              </div>
            ))}
          </Card>

          <Card className="space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">About Equator</p>
            <p className="text-[12px] leading-relaxed text-slate-500">
              Equator is a multi-tenant SaaS revenue operations platform. It unifies creator management,
              campaign orchestration, financial tracking, and AI-powered automation into a single command center.
            </p>
          </Card>
        </div>
      </div>
    </section>
  );
}
