"use client";

import { usePathname } from "@/i18n/navigation";

/**
 * Subtle tactile film-grain noise overlay applied globally across non-auth pages.
 * Uses an inline SVG fractalNoise data URI with mix-blend-mode for zero-JS GPU rendering.
 */
export function GrainOverlay() {
  const path = usePathname();
  if (/^\/(login|register|forgot-password)(\/|$)/.test(path || "")) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 opacity-[0.03] dark:opacity-[0.045]"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        mixBlendMode: "overlay",
      }}
    />
  );
}
