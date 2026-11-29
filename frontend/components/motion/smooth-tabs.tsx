"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface TabOption<T extends string> {
  key: T;
  label: string;
  count?: number;
}

/**
 * Tab bar with Framer Motion layoutId sliding underline indicator.
 */
export function SmoothTabs<T extends string>({
  tabs,
  value,
  onChange,
  layoutId = "smooth-tab-indicator",
  className,
}: {
  tabs: TabOption<T>[];
  value: T;
  onChange: (key: T) => void;
  layoutId?: string;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <div
      className={cn(
        "flex gap-1 border-b border-border/60 overflow-x-auto scrollbar-hide",
        className
      )}
      role="tablist"
    >
      {tabs.map((tab) => {
        const active = value === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.key)}
            className={cn(
              "relative whitespace-nowrap px-4 py-2.5 text-sm font-medium transition-colors",
              active
                ? "text-primary"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <span className="relative z-10 inline-flex items-center gap-2">
              {tab.label}
              {tab.count !== undefined && (
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-xs tabular-nums transition-colors",
                    active
                      ? "bg-primary/15 text-primary font-semibold"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {tab.count}
                </span>
              )}
            </span>
            {active &&
              (prefersReduced ? (
                <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-primary" />
              ) : (
                <motion.span
                  layoutId={layoutId}
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-primary"
                />
              ))}
          </button>
        );
      })}
    </div>
  );
}
