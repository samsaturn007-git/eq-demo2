import { InsightCard } from "@/components/ai/InsightCard";
import { AgencyPortfolio } from "@/components/agency/AgencyPortfolio";
import { getDemoAgencyClients } from "@/lib/demo-data";
import { formatCurrency } from "@/lib/formatting";

export default function AgencyPage() {
  const clients = getDemoAgencyClients();
  const totalMrr = clients.reduce((sum, client) => sum + client.mrr, 0);
  const strongCount = clients.filter((client) => client.health === "strong").length;
  const watchCount = clients.filter((client) => client.health === "watch").length;
  const riskCount = clients.filter((client) => client.health === "risk").length;
  const totalCampaigns = clients.reduce((sum, client) => sum + client.campaignsLive, 0);

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Workspace</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink">Agency Portfolio</h2>
        <p className="mt-1 text-[13px] text-slate-500">Manage multi-client health, reporting, and onboarding workflows from one command center.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InsightCard title="Managed Clients" value={String(clients.length)} hint="Current active retainers." />
        <InsightCard title="Portfolio MRR" value={formatCurrency(totalMrr)} hint="Estimated recurring account value." />
        <InsightCard title="Strong Accounts" value={String(strongCount)} hint={`${watchCount} watch | ${riskCount} risk`} />
        <InsightCard title="Live Campaigns" value={String(totalCampaigns)} hint="Active campaigns across all clients." />
      </div>

      <AgencyPortfolio clients={clients} />
    </section>
  );
}
