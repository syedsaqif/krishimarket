"use client";

import { usePathname } from "@/i18n/navigation";

export function MarketStage({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  if (path === "/") return <main className="story-home">{children}</main>;

  const auth = /^\/(login|register|forgot-password)(\/|$)/.test(path);
  if (auth) return (
    <main className="access-stage" key={path}>
      <aside className="access-portrait" aria-hidden="true" />
      <div className="access-form">{children}</div>
    </main>
  );

  const scene = path.startsWith("/farmer") ? "grower"
    : /^\/(lots|prices|price-alerts|admin)/.test(path) ? "mandi" : "buyer";
  return <main key={path} className={`work-stage scene-${scene}`}>{children}</main>;
}
