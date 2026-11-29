"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * Animated connecting progress line drawn across the 3 "How It Works" steps on scroll.
 */
export function HowItWorksLine() {
  const prefersReduced = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none hidden md:block relative h-px w-full mb-2"
    >
      <svg
        className="w-full h-3 overflow-visible"
        viewBox="0 0 1000 12"
        preserveAspectRatio="none"
        fill="none"
      >
        <line
          x1="0"
          y1="6"
          x2="1000"
          y2="6"
          stroke="hsl(var(--border))"
          strokeWidth="1.5"
          strokeDasharray="6 6"
        />
        {prefersReduced ? (
          <line
            x1="0"
            y1="6"
            x2="1000"
            y2="6"
            stroke="hsl(var(--accent))"
            strokeWidth="2"
          />
        ) : (
          <motion.line
            x1="0"
            y1="6"
            x2="1000"
            y2="6"
            stroke="hsl(var(--accent))"
            strokeWidth="2"
            initial={{ pathLength: 0, opacity: 0.3 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          />
        )}
      </svg>
    </div>
  );
}
