"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Interactive card surface with desktop cursor-following ambient gradient glow
 * and smooth spring lift. Gracefully falls back to subtle elevation on touch devices.
 */
export function GlowCard({
  children,
  className,
  glowColor = "hsl(var(--primary) / 0.12)",
  borderGlow = false,
}: {
  children: ReactNode;
  className?: string;
  glowColor?: string;
  borderGlow?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    if (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches) {
      return;
    }
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPosition({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={prefersReduced ? undefined : { y: -3 }}
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
      className={cn(
        "group/glow relative overflow-hidden rounded-xl border border-border/65 bg-card transition-[border-color,box-shadow] duration-300 hover:border-primary/40 hover:shadow-lg",
        borderGlow && "animated-gradient-border",
        className
      )}
    >
      {!prefersReduced && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden transition-opacity duration-300 md:block"
          style={{
            opacity: isHovered ? 1 : 0,
            background: `radial-gradient(380px circle at ${position.x}px ${position.y}px, ${glowColor}, transparent 65%)`,
          }}
        />
      )}
      <div className="relative h-full">{children}</div>
    </motion.div>
  );
}
