"use client";

import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

export function Counter({
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
  duration = 1.1,
  formatIndian = true,
  className = "",
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
  formatIndian?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState<number>(value);
  const prevValue = useRef<number>(0);

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(value);
      prevValue.current = value;
      return;
    }
    if (!isInView) return;

    const from = prevValue.current;
    const controls = animate(from, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(latest),
      onComplete: () => {
        setDisplay(value);
        prevValue.current = value;
      },
    });

    return () => controls.stop();
  }, [value, isInView, prefersReduced, duration]);

  const formatted = formatIndian
    ? Number(display.toFixed(decimals)).toLocaleString("en-IN", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })
    : display.toFixed(decimals);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
