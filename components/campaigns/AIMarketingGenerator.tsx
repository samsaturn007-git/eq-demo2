"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/Badge";

type GeneratedContent = {
  caption?: string;
  hashtags?: string[];
  callToAction?: string;
  bestTime?: string;
  subject?: string;
  previewText?: string;
  opening?: string;
  body?: string;
  cta?: string;
  closing?: string;
  headline?: string;
  primary?: string;
  description?: string;
  targeting?: string;
};

type MarketingContentType = "social-post" | "email" | "ad-copy" | "campaign-brief";

export function AIMarketingGenerator({ campaignName }: { campaignName: string }) {
  const [loading, setLoading] = useState(false);
  const [type, setType] = useState<MarketingContentType>("social-post");
  const [platform, setPlatform] = useState("instagram");
  const [tone, setTone] = useState("elegant");
  const [context, setContext] = useState("");
  const [generated, setGenerated] = useState<GeneratedContent | null>(null);
  const [confidence, setConfidence] = useState<number | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/ai/marketing/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, platform, tone, context: context || `Campaign: ${campaignName}` })
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Failed to generate content");
      }

      setGenerated(payload.generated);
      setConfidence(payload.confidence);
      setSuggestions(payload.suggestions || []);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to generate content";
      setError(message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text);
  }

  return (
    <Card className="space-y-4">
      <div>
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-ink">AI Marketing Content Generator</h3>
          <Badge variant="magenta">AI-Powered</Badge>
        </div>
        <p className="mt-0.5 text-[12px] text-slate-500">
          Generate on-brand marketing content for {campaignName}
        </p>
      </div>

      <form className="space-y-4" onSubmit={onSubmit}>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-slate-600 dark:text-slate-400">
              Content Type
            </label>
            <select
              className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-[13px] text-slate-700 focus:border-magenta/40 focus:outline-none focus:ring-2 focus:ring-magenta/10 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
              value={type}
              onChange={(e) => setType(e.target.value as MarketingContentType)}
            >
              <option value="social-post">Social Media Post</option>
              <option value="email">Email Campaign</option>
              <option value="ad-copy">Ad Copy</option>
              <option value="campaign-brief">Creator Brief</option>
            </select>
          </div>

          {(type === "social-post" || type === "ad-copy") && (
            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-slate-600 dark:text-slate-400">
                Platform
              </label>
              <select
                className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-[13px] text-slate-700 focus:border-magenta/40 focus:outline-none focus:ring-2 focus:ring-magenta/10 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
              >
                <option value="instagram">Instagram</option>
                <option value="tiktok">TikTok</option>
                <option value="facebook">Facebook</option>
                {type === "ad-copy" && <option value="google">Google Ads</option>}
                {type === "ad-copy" && <option value="meta">Meta Ads</option>}
              </select>
            </div>
          )}

          {type === "email" && (
            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-slate-600 dark:text-slate-400">
                Tone
              </label>
              <select
                className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-[13px] text-slate-700 focus:border-magenta/40 focus:outline-none focus:ring-2 focus:ring-magenta/10 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                value={tone}
                onChange={(e) => setTone(e.target.value)}
              >
                <option value="elegant">Elegant & Sophisticated</option>
                <option value="friendly">Warm & Friendly</option>
                <option value="urgent">Urgent & Compelling</option>
                <option value="educational">Educational & Informative</option>
              </select>
            </div>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-[12px] font-medium text-slate-600 dark:text-slate-400">
            Additional Context (Optional)
          </label>
          <textarea
            className="min-h-20 w-full rounded-lg border border-slate-200 bg-white p-3 text-[13px] text-slate-700 placeholder:text-slate-400 focus:border-magenta/40 focus:outline-none focus:ring-2 focus:ring-magenta/10 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="E.g., Emphasize sustainability, highlight new Spring colors, include Valentine's Day angle..."
          />
        </div>

        <Button type="submit" disabled={loading}>
          {loading ? "Generating..." : "Generate Content"}
        </Button>
      </form>

      {error ? (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
          {error}
        </p>
      ) : null}

      {generated && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Generated Content</p>
            {confidence && <Badge variant="success">AI Confidence: {(confidence * 100).toFixed(0)}%</Badge>}
          </div>

          <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-4 dark:border-white/5 dark:bg-white/[0.02]">
            {type === "social-post" && (
              <div className="space-y-3">
                {generated.caption && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Caption</p>
                      <button
                        onClick={() => copyToClipboard(generated.caption!)}
                        className="text-[11px] text-magenta hover:underline"
                      >
                        Copy
                      </button>
                    </div>
                    <p className="whitespace-pre-line text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
                      {generated.caption}
                    </p>
                  </div>
                )}
                {generated.hashtags && generated.hashtags.length > 0 && (
                  <div>
                    <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-slate-400">Hashtags</p>
                    <div className="flex flex-wrap gap-1.5">
                      {generated.hashtags.map((tag, i) => (
                        <Badge key={i} variant="neutral">{tag}</Badge>
                      ))}
                    </div>
                  </div>
                )}
                {generated.callToAction && (
                  <div>
                    <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">Call to Action</p>
                    <p className="text-[13px] font-medium text-slate-700 dark:text-slate-300">{generated.callToAction}</p>
                  </div>
                )}
                {generated.bestTime && (
                  <div>
                    <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">Best Posting Time</p>
                    <p className="text-[12px] text-slate-600 dark:text-slate-400">{generated.bestTime}</p>
                  </div>
                )}
              </div>
            )}

            {type === "email" && (
              <div className="space-y-3">
                {generated.subject && (
                  <div>
                    <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">Subject Line</p>
                    <p className="text-[14px] font-medium text-slate-700 dark:text-slate-300">{generated.subject}</p>
                  </div>
                )}
                {generated.previewText && (
                  <div>
                    <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">Preview Text</p>
                    <p className="text-[13px] text-slate-600 dark:text-slate-400">{generated.previewText}</p>
                  </div>
                )}
                <div className="h-px bg-slate-200 dark:bg-white/10" />
                {generated.opening && (
                  <div>
                    <p className="text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">{generated.opening}</p>
                  </div>
                )}
                {generated.body && (
                  <div>
                    <p className="whitespace-pre-line text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">{generated.body}</p>
                  </div>
                )}
                {generated.cta && (
                  <div className="flex justify-center">
                    <div className="rounded-lg bg-magenta px-6 py-3 text-[13px] font-medium text-white">
                      {generated.cta}
                    </div>
                  </div>
                )}
                {generated.closing && (
                  <div>
                    <p className="whitespace-pre-line text-[13px] text-slate-600 dark:text-slate-400">{generated.closing}</p>
                  </div>
                )}
              </div>
            )}

            {type === "ad-copy" && (
              <div className="space-y-3">
                {generated.headline && (
                  <div>
                    <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">Headline</p>
                    <p className="text-[15px] font-semibold text-slate-700 dark:text-slate-300">{generated.headline}</p>
                  </div>
                )}
                {generated.primary && (
                  <div>
                    <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">Primary Text</p>
                    <p className="text-[13px] text-slate-700 dark:text-slate-300">{generated.primary}</p>
                  </div>
                )}
                {generated.description && (
                  <div>
                    <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">Description</p>
                    <p className="text-[13px] text-slate-600 dark:text-slate-400">{generated.description}</p>
                  </div>
                )}
                {generated.cta && (
                  <div>
                    <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">CTA Button</p>
                    <div className="inline-block rounded-lg bg-blue-600 px-5 py-2 text-[12px] font-medium text-white">
                      {generated.cta}
                    </div>
                  </div>
                )}
                {generated.targeting && (
                  <div>
                    <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">Recommended Targeting</p>
                    <p className="text-[12px] text-slate-600 dark:text-slate-400">{generated.targeting}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {suggestions.length > 0 && (
            <div className="rounded-lg border border-blue-100 bg-blue-50/50 p-3 dark:border-blue-500/20 dark:bg-blue-500/5">
              <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-blue-600 dark:text-blue-400">
                AI Suggestions
              </p>
              <ul className="space-y-1.5 text-[12px] text-blue-700/80 dark:text-blue-300/80">
                {suggestions.map((suggestion, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-0.5">•</span>
                    <span>{suggestion}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
