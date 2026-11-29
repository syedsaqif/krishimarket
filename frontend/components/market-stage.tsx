"use client";

import { useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";

export function MarketStage({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const home = useTranslations("home");
  if (path === "/") return <main className="story-home">{children}</main>;

  const auth = /^\/(login|register|forgot-password)(\/|$)/.test(path);
  if (auth) return (
    <main className="access-stage" key={path}>
      <aside className="access-portrait" aria-hidden="true">
        <div className="access-caption"><span>{home("headline")}</span><em>{home("headlineAccent")}</em></div>
      </aside>
      <div className="access-form">{children}</div>
    </main>
  );

  const scene = path.startsWith("/farmer") ? "grower"
    : /^\/(lots|prices|price-alerts|admin)/.test(path) ? "mandi" : "buyer";
  return <main key={path} className={`work-stage scene-${scene}`}>{children}</main>;
}
