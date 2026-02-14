import { useEffect, useMemo, useState, type HTMLAttributes } from "react";
import Image from "next/image";
import { getAvatarImageUrl } from "@/lib/visual-assets";
import { cn } from "@/lib/utils";

type AvatarSize = "sm" | "md" | "lg";

type AvatarProps = HTMLAttributes<HTMLDivElement> & {
  label: string;
  size?: AvatarSize;
  accent?: boolean;
  src?: string | null;
};

const sizeClasses: Record<AvatarSize, string> = {
  sm: "h-7 w-7 text-[10px]",
  md: "h-9 w-9 text-[11px]",
  lg: "h-11 w-11 text-[12px]"
};

const sizePixels: Record<AvatarSize, number> = {
  sm: 28,
  md: 36,
  lg: 44
};

function cleanLabel(label: string) {
  return label.replace(/^@/, "").replace(/[^a-zA-Z0-9\s]/g, " ").trim();
}

function initials(label: string) {
  const normalized = cleanLabel(label);

  if (!normalized) {
    return "NA";
  }

  const tokens = normalized.split(/\s+/).filter(Boolean);

  if (tokens.length === 1) {
    return tokens[0].slice(0, 2).toUpperCase();
  }

  return `${tokens[0][0]}${tokens[1][0]}`.toUpperCase();
}

function gradientFromSeed(seed: string, accent: boolean) {
  let hash = 0;

  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
  }

  const hue = hash % 360;
  const secondaryHue = (hue + (accent ? 48 : 28)) % 360;

  return `linear-gradient(140deg, hsl(${hue} 72% 56%), hsl(${secondaryHue} 78% 50%))`;
}

export function Avatar({ label, size = "md", accent = false, src, className, ...props }: AvatarProps) {
  const token = initials(label);
  const [imageFailed, setImageFailed] = useState(false);
  const resolvedImage = useMemo(() => src ?? getAvatarImageUrl(label), [label, src]);

  useEffect(() => {
    setImageFailed(false);
  }, [resolvedImage]);

  return (
    <div
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold tracking-wide text-white shadow-sm ring-1 ring-black/5 dark:ring-white/10",
        sizeClasses[size],
        className
      )}
      style={{ backgroundImage: gradientFromSeed(label, accent) }}
      aria-hidden
      {...props}
    >
      {!imageFailed && resolvedImage ? (
        <Image
          src={resolvedImage}
          alt={label}
          width={sizePixels[size]}
          height={sizePixels[size]}
          sizes={`${sizePixels[size]}px`}
          className="h-full w-full object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        token
      )}
    </div>
  );
}
