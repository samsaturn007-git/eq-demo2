import { ContentLibrary } from "@/components/content/ContentLibrary";
import { apiGet } from "@/lib/server-api";
import type { Campaign, Creator } from "@/lib/types";

export default async function ContentPage() {
  const [campaignResult, creatorResult] = await Promise.all([
    apiGet<{ campaigns: Campaign[] }>("/api/campaigns"),
    apiGet<{ creators: Creator[] }>("/api/creators")
  ]);

  const campaigns = campaignResult.data?.campaigns ?? [];
  const creators = creatorResult.data?.creators ?? [];

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Operations</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink">Content Library</h2>
        <p className="mt-1 text-[13px] text-slate-500">Centralized content operations across campaign assets, approvals, and publishing calendar views.</p>
      </div>

      <ContentLibrary campaigns={campaigns} creators={creators} />
    </section>
  );
}
