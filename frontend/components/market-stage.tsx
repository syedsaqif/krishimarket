"use client";

import { motion, useReducedMotion } from "framer-motion";
import { usePathname } from "@/i18n/navigation";

export function MarketStage({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const prefersReduced = useReducedMotion();

  if (path === "/") return <main className="story-home">{children}</main>;

  // Login, sign-up, and password recovery remain completely unchanged
  const auth = /^\/(login|register|forgot-password)(\/|$)/.test(path);
  if (auth)
    return (
      <main className="access-stage" key={path}>
        <aside className="access-portrait" aria-hidden="true" />
        <div className="access-form">{children}</div>
      </main>
    );

  const scene = path.startsWith("/farmer")
    ? "grower"
    : /^\/(lots|prices|price-alerts|admin)/.test(path)
    ? "mandi"
    : "buyer";

  if (prefersReduced) {
    return (
      <main key={path} className={`work-stage scene-${scene}`}>
        {children}
      </main>
    );
  }

  return (
    <motion.main
      key={path}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      className={`work-stage scene-${scene}`}
    >
      {children}
    </motion.main>
  );
}
