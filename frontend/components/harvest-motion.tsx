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

    const arch = container.querySelector<HTMLElement>(".harvest-arch");
    const motion = matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    function paint() {
      frame = 0;
      arch?.style.setProperty("--drift", Math.min(42, Math.max(0, window.scrollY * 0.075)) + "px");
    }
    function scroll() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function configure() {
      window.removeEventListener("scroll", scroll);
      cancelAnimationFrame(frame);
      frame = 0;
      if (motion.matches) {
        paint();
        window.addEventListener("scroll", scroll, { passive: true });
      } else {
        arch?.style.removeProperty("--drift");
      }
    }
    configure();
    motion.addEventListener("change", configure);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", configure);
      window.removeEventListener("scroll", scroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return <div ref={root}>{children}</div>;
}
