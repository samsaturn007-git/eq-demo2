import { InsightCard } from "@/components/ai/InsightCard";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/card";
import { getDemoAgencyClients } from "@/lib/demo-data";
import { formatCurrency, formatDateTime } from "@/lib/formatting";

export default function AgencyPage() {
  const clients = getDemoAgencyClients();
  const totalMrr = clients.reduce((sum, c) => sum + c.mrr, 0);
  const strongCount = clients.filter((c) => c.health === "strong").length;
  const watchCount = clients.filter((c) => c.health === "watch").length;
  const riskCount = clients.filter((c) => c.health === "risk").length;
  const totalCampaigns = clients.reduce((sum, c) => sum + c.campaignsLive, 0);

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Workspace</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink">Agency Portfolio</h2>
        <p className="mt-1 text-[13px] text-slate-500">Multi-client snapshot for account health, MRR, and activation intensity.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InsightCard title="Managed Clients" value={String(clients.length)} hint="Current active retainers." />
        <InsightCard title="Portfolio MRR" value={formatCurrency(totalMrr)} hint="Estimated recurring account value." />
        <InsightCard title="Strong Accounts" value={String(strongCount)} hint={`${watchCount} watch | ${riskCount} at risk`} />
        <InsightCard title="Live Campaigns" value={String(totalCampaigns)} hint="Active campaigns across all clients." />
      </div>

      {/* Health Distribution */}
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { label: "Strong", count: strongCount, variant: "success" as const },
          { label: "Watch", count: watchCount, variant: "warning" as const },
          { label: "At Risk", count: riskCount, variant: "danger" as const }
        ].map((item) => (
          <Card key={item.label} className="flex items-center justify-between">
            <div>
              <p className="text-[12px] text-slate-500">{item.label}</p>
              <p className="text-xl font-semibold text-ink">{item.count} clients</p>
            </div>
            <Badge variant={item.variant}>{item.label}</Badge>
          </Card>
        ))}
      </div>

      <Card className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-ink">Client Overview</p>
          <p className="text-[11px] text-slate-400">{clients.length} clients</p>
        </div>
        {clients.map((client) => (
          <div key={client.id} className="rounded-lg border border-slate-100 p-3 dark:border-white/5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[13px] font-medium text-slate-700 dark:text-slate-300">{client.name}</p>
              <Badge variant={client.health === "strong" ? "success" : client.health === "watch" ? "warning" : "danger"}>
                {client.health}
              </Badge>
            </div>
            <div className="mt-1.5 flex items-center gap-3 text-[12px] text-slate-500">
              <span>{client.vertical}</span>
              <span>{client.campaignsLive} live campaigns</span>
              <span className="font-medium">{formatCurrency(client.mrr)}/mo</span>
            </div>
            <p className="mt-1 text-[10px] font-medium uppercase tracking-wider text-slate-400">Last sync {formatDateTime(client.lastSyncAt)}</p>
          </div>
        ))}
      </Card>
    </section>
  );
}
