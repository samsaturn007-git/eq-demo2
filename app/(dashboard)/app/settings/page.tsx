import { InsightCard } from "@/components/ai/InsightCard";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/card";
import { requireBusinessContextForPage } from "@/lib/page-context";

export default async function SettingsPage() {
  const { userId, businessId } = await requireBusinessContextForPage();

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-[var(--font-display)] text-3xl font-semibold text-ink">Workspace Settings</h2>
        <p className="mt-1 text-sm text-slate-600">Identity, environment mode, and operating preferences.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InsightCard title="User" value={userId.slice(0, 8)} hint="Authenticated account context." />
        <InsightCard title="Business" value={businessId.slice(0, 8)} hint="Active tenant scope." />
        <InsightCard title="Mode" value="Hybrid Data" hint="Live tables + smart mock fallback." />
        <InsightCard title="Region" value="US" hint="Locale-ready date and currency formatting." />
      </div>

      <Card className="space-y-3">
        <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3">
          <p className="text-sm text-slate-700">AI Assist in Inbox</p>
          <Badge variant="success">Enabled</Badge>
        </div>
        <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3">
          <p className="text-sm text-slate-700">Automatic Demo Data Fallback</p>
          <Badge variant="info">Enabled</Badge>
        </div>
        <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3">
          <p className="text-sm text-slate-700">Payout Double-Approval</p>
          <Badge variant="warning">Optional</Badge>
        </div>
      </Card>
    </section>
  );
}
