import { InsightCard } from "@/components/ai/InsightCard";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/card";
import { getDemoAgencyClients } from "@/lib/demo-data";
import { formatCurrency, formatDateTime } from "@/lib/formatting";

export default function AgencyPage() {
  const clients = getDemoAgencyClients();
  const totalMrr = clients.reduce((sum, client) => sum + client.mrr, 0);
  const strongCount = clients.filter((client) => client.health === "strong").length;

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-[var(--font-display)] text-3xl font-semibold text-ink">Agency Portfolio</h2>
        <p className="mt-1 text-sm text-slate-600">Multi-client snapshot for account health, MRR, and activation intensity.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <InsightCard title="Managed Clients" value={String(clients.length)} hint="Current active retainers." />
        <InsightCard title="Portfolio MRR" value={formatCurrency(totalMrr)} hint="Estimated recurring account value." />
        <InsightCard title="Strong Accounts" value={String(strongCount)} hint="Accounts with healthy performance signals." />
      </div>

      <Card className="space-y-3">
        {clients.map((client) => (
          <div key={client.id} className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="font-medium text-slate-900">{client.name}</p>
              <Badge
                variant={client.health === "strong" ? "success" : client.health === "watch" ? "warning" : "danger"}
              >
                {client.health}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              {client.vertical} | {client.campaignsLive} live campaigns | MRR {formatCurrency(client.mrr)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Last sync {formatDateTime(client.lastSyncAt)}</p>
          </div>
        ))}
      </Card>
    </section>
  );
}
