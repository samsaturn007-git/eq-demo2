"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Modal } from "@/components/ui/Modal";
import { SlideOver } from "@/components/ui/SlideOver";
import { useToast } from "@/components/ui/ToastProvider";
import { formatDateTime } from "@/lib/formatting";
import type { DemoBrandAsset } from "@/lib/demo-data";
import { getBrandAssetImage } from "@/lib/visual-assets";

type BrandWorkspaceProps = {
  initialAssets: DemoBrandAsset[];
};

export function BrandWorkspace({ initialAssets }: BrandWorkspaceProps) {
  const { notify } = useToast();
  const [assets, setAssets] = useState(initialAssets);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [shareLink, setShareLink] = useState<string | null>(null);
  const [styleGuide, setStyleGuide] = useState<string | null>(null);
  const [uploadName, setUploadName] = useState("");
  const [uploadType, setUploadType] = useState("template");

  const activeAsset = useMemo(() => assets.find((asset) => asset.id === activeId) ?? null, [activeId, assets]);

  function mockUpload() {
    if (!uploadName.trim()) {
      notify({
        tone: "warning",
        title: "Asset name required",
        description: "Enter a name before uploading."
      });
      return;
    }

    setAssets((prev) => [
      {
        id: `asset-${Date.now()}`,
        type: uploadType as DemoBrandAsset["type"],
        name: uploadName,
        updated_at: new Date().toISOString(),
        status: "draft"
      },
      ...prev
    ]);

    setUploadName("");
    setUploadType("template");
    setUploadOpen(false);
    notify({
      tone: "success",
      title: "Asset uploaded",
      description: "New draft asset added to the brand library."
    });
  }

  function generateShareLink() {
    const token = Math.random().toString(36).slice(2, 10);
    const expires = new Date(Date.now() + 1000 * 60 * 60 * 24 * 3).toLocaleDateString();
    setShareLink(`https://equator.app/brand/share/${token} (expires ${expires})`);
    notify({
      tone: "info",
      title: "Share link generated",
      description: "Creator portal link copied to dashboard context."
    });
  }

  function generateStyleGuide() {
    const palette = assets.some((asset) => asset.type === "palette") ? ["#F020A7", "#0b4ac8", "#1ab28a"] : ["#111827", "#374151", "#9CA3AF"];
    const guide = [
      `Primary palette: ${palette.join(", ")}`,
      "Typography: Display headings with Sora, body with Manrope.",
      "Voice: confident, modern, direct, and business-outcome focused.",
      "Creative guardrails: clear product framing, high-contrast visuals, and concise CTA copy."
    ].join("\n");

    setStyleGuide(guide);
    notify({
      tone: "success",
      title: "Style guide generated",
      description: "AI guardrails are ready for review."
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" onClick={() => setUploadOpen(true)}>Upload Asset</Button>
        <Button variant="secondary" onClick={generateShareLink}>Generate Brand Kit Link</Button>
        <Button variant="secondary" onClick={generateStyleGuide}>AI Style Guide</Button>
      </div>

      {shareLink ? (
        <Card className="space-y-1">
          <p className="text-[11px] uppercase tracking-wider text-slate-400">Brand Kit Share Link</p>
          <p className="text-sm text-slate-700 dark:text-slate-200">{shareLink}</p>
        </Card>
      ) : null}

      {styleGuide ? (
        <Card className="space-y-2">
          <p className="text-[11px] uppercase tracking-wider text-slate-400">Generated Style Guide</p>
          <pre className="whitespace-pre-wrap rounded-lg border border-slate-100 bg-slate-50/70 p-3 text-xs text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">{styleGuide}</pre>
        </Card>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {assets.map((asset) => (
          <button
            key={asset.id}
            type="button"
            onClick={() => setActiveId(asset.id)}
            className="eq-surface rounded-xl p-3 text-left transition hover:border-magenta/20 hover:bg-magenta/5"
          >
            <Image
              src={getBrandAssetImage(asset.type, `${asset.name}-${asset.id}`)}
              alt={`${asset.name} preview`}
              width={900}
              height={520}
              sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
              className={`mb-2 h-28 w-full rounded-lg ${asset.type === "logo" ? "bg-white p-2 object-contain dark:bg-white/[0.05]" : "object-cover"}`}
            />
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-ink dark:text-slate-100">{asset.name}</p>
              <Badge variant={asset.status === "approved" ? "success" : "warning"}>{asset.status}</Badge>
            </div>
            <p className="mt-1 text-xs text-slate-500">{asset.type} • {formatDateTime(asset.updated_at)}</p>
          </button>
        ))}
      </div>

      <SlideOver
        open={Boolean(activeAsset)}
        onClose={() => setActiveId(null)}
        title={activeAsset?.name ?? "Asset Detail"}
        subtitle="Preview, metadata, and approval controls"
      >
        {activeAsset ? (
          <div className="space-y-3">
            <Image
              src={getBrandAssetImage(activeAsset.type, `${activeAsset.name}-${activeAsset.id}-detail`)}
              alt={`${activeAsset.name} detail preview`}
              width={900}
              height={520}
              sizes="(max-width: 768px) 100vw, 50vw"
              className={`h-52 w-full rounded-lg ${activeAsset.type === "logo" ? "bg-white p-3 object-contain dark:bg-white/[0.05]" : "object-cover"}`}
            />
            <div className="rounded-lg border border-slate-100 p-3 dark:border-white/10">
              <p className="text-xs text-slate-400">Type</p>
              <p className="text-sm text-slate-700 dark:text-slate-200">{activeAsset.type}</p>
            </div>
            <div className="rounded-lg border border-slate-100 p-3 dark:border-white/10">
              <p className="text-xs text-slate-400">Version History</p>
              <p className="text-sm text-slate-700 dark:text-slate-200">v3.2 updated {formatDateTime(activeAsset.updated_at)}</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                onClick={() =>
                  setAssets((prev) => prev.map((asset) => (asset.id === activeAsset.id ? { ...asset, status: asset.status === "approved" ? "draft" : "approved" } : asset)))
                }
              >
                Toggle Approval
              </Button>
              <Button variant="secondary">Download</Button>
            </div>
          </div>
        ) : null}
      </SlideOver>

      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload Brand Asset"
        footer={<Button onClick={mockUpload}>Upload</Button>}
      >
        <div className="space-y-3">
          <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500 dark:border-white/20">
            Drag and drop files here or choose from local disk.
          </div>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-500">Asset Name</span>
            <input
              value={uploadName}
              onChange={(event) => setUploadName(event.target.value)}
              className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-500">Type</span>
            <select value={uploadType} onChange={(event) => setUploadType(event.target.value)} className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm">
              <option value="logo">Logo</option>
              <option value="palette">Palette</option>
              <option value="voice">Voice</option>
              <option value="template">Template</option>
            </select>
          </label>
        </div>
      </Modal>
    </div>
  );
}
