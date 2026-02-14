"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

type CommandEntity = {
  id: string;
  type: "campaign" | "creator" | "order" | "automation" | "thread";
  label: string;
  href: string;
  meta?: string;
};

type RecentItem = {
  label: string;
  href: string;
};

type FetchPayload<T> = {
  [key: string]: T[];
};

const QUICK_ACTIONS = [
  { label: "New Campaign", href: "/app/campaigns/new" },
  { label: "Find Creators", href: "/app/creators" },
  { label: "Approve Payouts", href: "/app/payouts" },
  { label: "Open Threads", href: "/app/inbox" },
  { label: "Automation Tower", href: "/app/automations" }
];

const RECENT_STORAGE_KEY = "eq_recent_entities";

function normalizeQuery(value: string) {
  return value.trim().toLowerCase();
}

export function AICommandBar() {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [entities, setEntities] = useState<CommandEntity[]>([]);
  const [loading, setLoading] = useState(false);
  const [recent, setRecent] = useState<RecentItem[]>([]);

  useEffect(() => {
    function onKeydown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((prev) => !prev);
      }

      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    function onOpenRequest() {
      setOpen(true);
    }

    window.addEventListener("keydown", onKeydown);
    window.addEventListener("eq-open-command-palette", onOpenRequest);

    return () => {
      window.removeEventListener("keydown", onKeydown);
      window.removeEventListener("eq-open-command-palette", onOpenRequest);
    };
  }, []);

  useEffect(() => {
    const next = [
      { label: pathname, href: pathname },
      ...recent.filter((item) => item.href !== pathname)
    ].slice(0, 5);

    setRecent(next);
    localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    const raw = localStorage.getItem(RECENT_STORAGE_KEY);
    if (!raw) return;

    try {
      const parsed = JSON.parse(raw) as RecentItem[];
      setRecent(parsed);
    } catch {
      setRecent([]);
    }
  }, []);

  useEffect(() => {
    if (!open || entities.length > 0) return;

    let active = true;

    async function loadEntities() {
      setLoading(true);

      try {
        const [campaignRes, creatorRes, orderRes, automationRes, threadRes] = await Promise.all([
          fetch("/api/campaigns"),
          fetch("/api/creators"),
          fetch("/api/orders"),
          fetch("/api/automations"),
          fetch("/api/inbox/threads")
        ]);

        const [campaignData, creatorData, orderData, automationData, threadData] = (await Promise.all([
          campaignRes.json().catch(() => ({ campaigns: [] })),
          creatorRes.json().catch(() => ({ creators: [] })),
          orderRes.json().catch(() => ({ orders: [] })),
          automationRes.json().catch(() => ({ automations: [] })),
          threadRes.json().catch(() => ({ threads: [] }))
        ])) as Array<FetchPayload<Record<string, unknown>>>;

        if (!active) return;

        const campaignEntities: CommandEntity[] = (campaignData.campaigns ?? []).map((campaign) => ({
          id: String(campaign.id),
          type: "campaign",
          label: String(campaign.name ?? "Untitled campaign"),
          meta: String(campaign.status ?? "draft"),
          href: `/app/campaigns/${campaign.id}`
        }));

        const creatorEntities: CommandEntity[] = (creatorData.creators ?? []).map((creator) => ({
          id: String(creator.id),
          type: "creator",
          label: String(creator.handle ?? "Unnamed creator"),
          meta: String(creator.platform ?? "platform"),
          href: `/app/creators/${creator.id}`
        }));

        const orderEntities: CommandEntity[] = (orderData.orders ?? []).map((order) => ({
          id: String(order.id),
          type: "order",
          label: String(order.external_order_id ?? `Order ${String(order.id).slice(0, 8)}`),
          meta: String(order.status ?? "placed"),
          href: "/app/orders"
        }));

        const automationEntities: CommandEntity[] = (automationData.automations ?? []).map((automation) => ({
          id: String(automation.id),
          type: "automation",
          label: String(automation.name ?? "Untitled automation"),
          meta: String(automation.status ?? "paused"),
          href: `/app/automations/${automation.id}`
        }));

        const threadEntities: CommandEntity[] = (threadData.threads ?? []).map((thread) => ({
          id: String(thread.id),
          type: "thread",
          label: `Thread ${String(thread.id).slice(0, 8)}`,
          meta: String(thread.status ?? "open"),
          href: "/app/inbox"
        }));

        setEntities([...campaignEntities, ...creatorEntities, ...orderEntities, ...automationEntities, ...threadEntities]);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadEntities();

    return () => {
      active = false;
    };
  }, [entities.length, open]);

  const normalizedQuery = normalizeQuery(query);

  const filteredEntities = useMemo(() => {
    if (!normalizedQuery) {
      return entities.slice(0, 8);
    }

    return entities
      .filter((entity) => {
        const haystack = `${entity.label} ${entity.meta ?? ""} ${entity.type} ${entity.id}`.toLowerCase();
        return haystack.includes(normalizedQuery);
      })
      .slice(0, 10);
  }, [entities, normalizedQuery]);

  function navigate(href: string) {
    setOpen(false);
    setQuery("");
    router.push(href);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-20 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 shadow-panel transition hover:border-magenta/30 hover:text-magenta dark:border-white/10 dark:bg-[#121320] dark:text-slate-200"
      >
        Open Command Palette
        <span className="ml-2 rounded border border-slate-200 px-1.5 py-0.5 text-[10px] dark:border-white/10">⌘K</span>
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 grid place-items-start p-4 pt-[10vh]">
          <button
            type="button"
            aria-label="Close command palette"
            className="absolute inset-0 bg-slate-950/30 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />

          <div className="eq-surface relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl">
            <div className="border-b border-slate-100 p-3 dark:border-white/10">
              <input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search campaigns, creators, orders, automations, threads..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-magenta/40 focus:outline-none dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-100"
              />
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-3">
              <div>
                <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.15em] text-slate-400">Quick Actions</p>
                <div className="mb-3 flex flex-wrap gap-1.5">
                  {QUICK_ACTIONS.map((action) => (
                    <button
                      key={action.label}
                      type="button"
                      onClick={() => navigate(action.href)}
                      className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-600 transition hover:border-magenta/30 hover:text-magenta dark:border-white/10 dark:text-slate-200"
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.15em] text-slate-400">Results</p>
                {loading ? <p className="text-sm text-slate-500">Loading entities...</p> : null}

                {!loading && filteredEntities.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 p-3 dark:border-white/10">
                    <p className="text-sm text-slate-500">No exact match found.</p>
                    <button
                      type="button"
                      className="mt-2 rounded-md bg-magenta px-3 py-1.5 text-xs font-medium text-white"
                      onClick={() => navigate(`/app/strategy?prompt=${encodeURIComponent(query)}`)}
                    >
                      Send to Strategy AI
                    </button>
                  </div>
                ) : null}

                <div className="space-y-1">
                  {filteredEntities.map((entity) => (
                    <button
                      key={`${entity.type}-${entity.id}`}
                      type="button"
                      onClick={() => navigate(entity.href)}
                      className="flex w-full items-center justify-between rounded-lg border border-transparent px-2.5 py-2 text-left transition hover:border-magenta/20 hover:bg-magenta/5"
                    >
                      <span>
                        <span className="block text-sm font-medium text-ink dark:text-slate-100">{entity.label}</span>
                        <span className="text-xs text-slate-500">
                          {entity.type}
                          {entity.meta ? ` • ${entity.meta}` : ""}
                        </span>
                      </span>
                      <span className={cn("rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wider", entity.type === "campaign" ? "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300" : entity.type === "creator" ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300" : entity.type === "automation" ? "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300" : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300")}>{entity.type}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.15em] text-slate-400">Recent</p>
                <div className="space-y-1">
                  {recent.map((item) => (
                    <button
                      key={item.href}
                      type="button"
                      onClick={() => navigate(item.href)}
                      className="block w-full rounded-md px-2.5 py-1.5 text-left text-xs text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-100"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
