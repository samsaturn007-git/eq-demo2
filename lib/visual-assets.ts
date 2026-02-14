type BrandAssetKind = "logo" | "palette" | "voice" | "template";

function normalizeSeed(seed: string) {
  const cleaned = seed.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return cleaned || "equator";
}

function hashSeed(seed: string) {
  let hash = 0;

  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
  }

  return hash;
}

function brandToken(seed: string) {
  const normalized = seed.replace(/[^a-zA-Z0-9\s]/g, " ").trim();
  const parts = normalized.split(/\s+/).filter(Boolean).slice(0, 2);
  const label = parts.join(" ") || "Equator Studio";
  return encodeURIComponent(label);
}

export function getAvatarImageUrl(seed: string) {
  const hash = hashSeed(seed);
  const bucket = hash % 2 === 0 ? "women" : "men";
  const imageIndex = hash % 90;
  return `https://randomuser.me/api/portraits/${bucket}/${imageIndex}.jpg`;
}

export function getBrandLogoUrl(seed: string) {
  return `https://placehold.co/360x120/f8fafc/0f172a/png?text=${brandToken(seed)}`;
}

export function getEditorialImageUrl(seed: string, width = 1200, height = 900) {
  const normalized = normalizeSeed(seed);
  return `https://picsum.photos/seed/${encodeURIComponent(normalized)}/${width}/${height}`;
}

export function getCreatorPortfolioImage(seed: string, index = 0) {
  return getEditorialImageUrl(`creator-${seed}-${index}`, 1200, 900);
}

export function getCampaignImage(seed: string, index = 0) {
  return getEditorialImageUrl(`campaign-${seed}-${index}`, 1200, 720);
}

export function getContentImage(seed: string, index = 0) {
  return getEditorialImageUrl(`content-${seed}-${index}`, 1200, 900);
}

export function getBrandAssetImage(type: BrandAssetKind, seed: string) {
  if (type === "logo") {
    return getBrandLogoUrl(seed);
  }

  if (type === "palette") {
    return getEditorialImageUrl(`palette-${seed}`, 900, 520);
  }

  if (type === "voice") {
    return getEditorialImageUrl(`voice-${seed}`, 900, 520);
  }

  return getEditorialImageUrl(`template-${seed}`, 900, 520);
}
