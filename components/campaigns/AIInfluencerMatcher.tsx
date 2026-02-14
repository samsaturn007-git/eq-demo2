"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/Badge";
import { formatCompactNumber, formatPercent } from "@/lib/formatting";

type MatchResult = {
  creator: {
    id: string;
    handle: string;
    platform: string;
    followers: number;
    engagement_rate: number;
    verified: boolean;
    style?: string;
  };
  fitScore: number;
  rationale: string;
  predictedROI: number;
  estimatedReach: number;
  audienceOverlap: number;
};

type AIInfluencerMatcherProps = {
  campaignId: string;
  campaignName: string;
  campaignObjective: string;
};

export function AIInfluencerMatcher({ campaignId, campaignName, campaignObjective }: AIInfluencerMatcherProps) {
  const [loading, setLoading] = useState(false);
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [criteria, setCriteria] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Simulate AI matching delay
      await new Promise(resolve => setTimeout(resolve, 1800));

      // Mock AI-generated matches for demo
      const mockMatches: MatchResult[] = [
        {
          creator: {
            id: "1",
            handle: "@elevatestyle.maya",
            platform: "instagram",
            followers: 287000,
            engagement_rate: 0.068,
            verified: true,
            style: "luxury-minimal"
          },
          fitScore: 0.94,
          rationale: "Perfect alignment with luxury minimalist aesthetic. Audience demographic (women 25-34) matches target market. High engagement on sustainable fashion content. Previous brand partnerships show strong conversion rates.",
          predictedROI: 4.2,
          estimatedReach: 195000,
          audienceOverlap: 0.87
        },
        {
          creator: {
            id: "2",
            handle: "@minimal.wardrobe.liv",
            platform: "instagram",
            followers: 198000,
            engagement_rate: 0.081,
            verified: true,
            style: "minimalist-capsule"
          },
          fitScore: 0.91,
          rationale: "Strong focus on capsule wardrobes and quality over quantity - direct alignment with brand values. Excellent save rate indicates audience ready to invest in pieces. Authentic storytelling style builds trust.",
          predictedROI: 3.8,
          estimatedReach: 160000,
          audienceOverlap: 0.82
        },
        {
          creator: {
            id: "3",
            handle: "@sustainable.style.jade",
            platform: "instagram",
            followers: 143000,
            engagement_rate: 0.076,
            verified: true,
            style: "eco-conscious"
          },
          fitScore: 0.89,
          rationale: "Sustainability-focused content creator with highly engaged audience. Audience actively seeks eco-friendly fashion brands. Strong track record with sustainable fashion partnerships. Lower follower count but higher purchase intent.",
          predictedROI: 3.5,
          estimatedReach: 108000,
          audienceOverlap: 0.79
        },
        {
          creator: {
            id: "4",
            handle: "@luxe.lifewithjess",
            platform: "youtube",
            followers: 423000,
            engagement_rate: 0.052,
            verified: true,
            style: "luxury-lifestyle"
          },
          fitScore: 0.86,
          rationale: "Long-form content allows for detailed product storytelling. Audience has higher household income. YouTube provides lasting visibility. Previous haul videos show strong click-through rates on affiliate links.",
          predictedROI: 3.2,
          estimatedReach: 220000,
          audienceOverlap: 0.74
        },
        {
          creator: {
            id: "5",
            handle: "@boho.dreams.nina",
            platform: "instagram",
            followers: 167000,
            engagement_rate: 0.071,
            verified: true,
            style: "bohemian-beach"
          },
          fitScore: 0.78,
          rationale: "Complementary aesthetic for Spring collection launch. High save rate suggests audience plans purchases carefully. Geographic location (Santa Barbara) aligns with lifestyle brand positioning. Growing account with authentic engagement.",
          predictedROI: 2.9,
          estimatedReach: 118000,
          audienceOverlap: 0.69
        }
      ];

      setMatches(mockMatches);
    } catch (err) {
      setError("Failed to generate matches. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="space-y-4">
      <div>
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-ink">AI Influencer Matching</h3>
          <Badge variant="magenta">Beta</Badge>
        </div>
        <p className="mt-0.5 text-[12px] text-slate-500">
          Find the best creators for &quot;{campaignName}&quot; with objective-aware AI matching.
        </p>
        <p className="mt-1 text-[11px] text-slate-400">Campaign {campaignId.slice(0, 8)} • {campaignObjective || "No objective set yet."}</p>
      </div>

      <form className="space-y-3" onSubmit={onSubmit}>
        <div>
          <label className="mb-1.5 block text-[12px] font-medium text-slate-600 dark:text-slate-400">
            Additional Criteria (Optional)
          </label>
          <textarea
            className="min-h-20 w-full rounded-lg border border-slate-200 bg-white p-3 text-[13px] text-slate-700 placeholder:text-slate-400 focus:border-magenta/40 focus:outline-none focus:ring-2 focus:ring-magenta/10 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
            value={criteria}
            onChange={(event) => setCriteria(event.target.value)}
            placeholder="E.g., Focus on sustainability advocates, prefer micro-influencers, must have previous fashion brand experience..."
          />
        </div>
        <Button type="submit" disabled={loading}>
          {loading ? "Analyzing 5000+ creators..." : "Find Best Matches"}
        </Button>
      </form>

      {error ? (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">{error}</p>
      ) : null}

      {matches.length > 0 ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Top {matches.length} Matches
            </p>
            <Badge variant="success">AI Confidence: 87%</Badge>
          </div>

          {matches.map((match, index) => (
            <div key={match.creator.id} className="rounded-lg border border-slate-100 p-4 dark:border-white/5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-magenta/10 text-[11px] font-semibold text-magenta">
                      {index + 1}
                    </span>
                    <h4 className="font-medium text-ink dark:text-slate-200">{match.creator.handle}</h4>
                    {match.creator.verified ? (
                      <Badge variant="success">✓ Verified</Badge>
                    ) : null}
                    <Badge variant="neutral">{match.creator.platform}</Badge>
                  </div>

                  <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[12px] md:grid-cols-4">
                    <div>
                      <p className="text-slate-400">Followers</p>
                      <p className="font-medium text-slate-700 dark:text-slate-300">
                        {formatCompactNumber(match.creator.followers)}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400">Engagement</p>
                      <p className="font-medium text-slate-700 dark:text-slate-300">
                        {formatPercent(match.creator.engagement_rate, 1)}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400">Est. Reach</p>
                      <p className="font-medium text-slate-700 dark:text-slate-300">
                        {formatCompactNumber(match.estimatedReach)}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400">Audience Match</p>
                      <p className="font-medium text-slate-700 dark:text-slate-300">
                        {formatPercent(match.audienceOverlap, 0)}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
                    {match.rationale}
                  </p>

                  {match.creator.style ? (
                    <div className="mt-2">
                      <Badge variant="neutral">{match.creator.style}</Badge>
                    </div>
                  ) : null}
                </div>

                <div className="text-right">
                  <div className="rounded-lg bg-emerald-50 px-3 py-2 dark:bg-emerald-500/10">
                    <p className="text-[10px] font-medium uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      Fit Score
                    </p>
                    <p className="text-xl font-semibold text-emerald-700 dark:text-emerald-300">
                      {formatPercent(match.fitScore, 0)}
                    </p>
                  </div>
                  <div className="mt-2 rounded-lg bg-blue-50 px-3 py-2 dark:bg-blue-500/10">
                    <p className="text-[10px] font-medium uppercase tracking-wider text-blue-600 dark:text-blue-400">
                      Pred. ROI
                    </p>
                    <p className="text-xl font-semibold text-blue-700 dark:text-blue-300">
                      {match.predictedROI.toFixed(1)}x
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex gap-2">
                <Button variant="ghost" size="sm">
                  View Profile
                </Button>
                <Button size="sm">Invite to Campaign</Button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      <div className="rounded-lg border border-blue-100 bg-blue-50/50 p-3 dark:border-blue-500/20 dark:bg-blue-500/5">
        <p className="text-[11px] font-medium uppercase tracking-wider text-blue-600 dark:text-blue-400">How It Works</p>
        <p className="mt-1 text-[12px] leading-relaxed text-blue-700/80 dark:text-blue-300/80">
          Our AI analyzes {formatCompactNumber(5000)}+ creators across Instagram, TikTok, and YouTube. We evaluate audience demographics,
          engagement quality, content style, brand alignment, and historical performance to find perfect matches for your campaign.
        </p>
      </div>
    </Card>
  );
}
