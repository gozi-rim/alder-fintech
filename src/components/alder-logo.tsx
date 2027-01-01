import React from "react";

interface AlderLogoProps {
  tone?: "dark" | "light";
  size?: "sm" | "md";
}

export function AlderLogo({ tone = "dark", size = "md" }: AlderLogoProps) {
  const isLight = tone === "light";
  const iconSize = size === "sm" ? 24 : 28;
  const strokePrimary = isLight ? "oklch(0.96 0.006 190)" : "oklch(0.315 0.068 178)";
  const strokeSecondary = isLight ? "oklch(0.76 0.025 182)" : "oklch(0.495 0.045 185)";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M5.5 19.5L14 6.5L22.5 19.5"
          stroke={strokePrimary}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M9.5 22L14 15L18.5 22"
          stroke={strokeSecondary}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={`font-display font-semibold tracking-[-0.03em] leading-none ${
          size === "sm" ? "text-[18px]" : "text-[21px]"
        } ${isLight ? "text-[oklch(0.97_0.005_185)]" : "text-ink"}`}
      >
        Alder
      </span>
    </span>
  );
}
