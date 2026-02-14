import Image from "next/image";
import { cn } from "@/lib/utils";

type EquatorLogoProps = {
  className?: string;
  showName?: boolean;
  size?: "sm" | "md" | "lg";
};

const SIZE_MAP = {
  sm: 28,
  md: 36,
  lg: 46
} as const;

export function EquatorLogo({ className, showName = false, size = "md" }: EquatorLogoProps) {
  const iconSize = SIZE_MAP[size];

  return (
    <div className={cn("inline-flex items-center gap-2", className)}>
      <Image
        src="/equator-logo.svg"
        alt="Equator"
        width={iconSize}
        height={iconSize}
        className="rounded-lg border border-white/10 bg-black object-cover shadow-[0_8px_20px_rgba(0,0,0,0.28)]"
        priority
      />
      {showName ? <span className="font-[var(--font-display)] text-lg font-semibold text-ink dark:text-slate-100">Equator</span> : null}
    </div>
  );
}

