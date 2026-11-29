"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function HarvestMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = root.current;
    if (!container || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("harvest-visible");
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.12 });
    container.querySelectorAll("[data-reveal]").forEach(panel => observer.observe(panel));

    return () => observer.disconnect();
  }, []);

  return <div ref={root}>{children}</div>;
}
