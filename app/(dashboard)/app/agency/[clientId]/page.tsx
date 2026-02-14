import { notFound } from "next/navigation";
import { ClientDetailWorkspace } from "@/components/agency/ClientDetailWorkspace";
import { getDemoAgencyClients } from "@/lib/demo-data";

type AgencyClientDetailPageProps = {
  params: {
    clientId: string;
  };
};

export default function AgencyClientDetailPage({ params }: AgencyClientDetailPageProps) {
  const client = getDemoAgencyClients().find((item) => item.id === params.clientId);

  if (!client) {
    notFound();
  }

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Client Detail</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink">{client.name}</h2>
        <p className="mt-1 text-[13px] text-slate-500">Dedicated workspace for client performance, activity, and report generation.</p>
      </div>

      <ClientDetailWorkspace client={client} />
    </section>
  );
}
