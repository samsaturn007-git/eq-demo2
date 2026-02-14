import Image from "next/image";
import { cn } from "@/lib/utils";

type EquatorLogoProps = {
  className?: string;
  showName?: boolean;
  size?: "sm" | "md" | "lg";
};

const SIZE_MAP = {
  sm: 24,
  md: 32,
  lg: 42
} as const;

export function EquatorLogo({ className, showName = false, size = "md" }: EquatorLogoProps) {
  const iconSize = SIZE_MAP[size];

  return (
    <div className={cn("inline-flex items-center gap-2.5", className)}>
      <Image
        src="/equator-logo.svg"
        alt="Equator"
        width={iconSize}
        height={iconSize}
        className="rounded-lg"
        priority
      />
      {showName ? <span className="font-[var(--font-display)] text-[15px] font-semibold text-ink dark:text-slate-100">Equator</span> : null}
    </div>
  );
}
