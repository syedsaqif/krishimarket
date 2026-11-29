import { cn } from "@/lib/utils";

/**
 * Ambient drifting organic gradient orbs for hero, AI, and CTA backdrops.
 * Pure CSS transforms for 60fps GPU compositing.
 */
export function FloatingShapes({
  variant = "hero",
  className,
}: {
  variant?: "hero" | "cta" | "ambient";
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden select-none",
        className
      )}
    >
      <div
        className={cn(
          "absolute -top-24 -left-16 h-72 w-72 rounded-full blur-3xl animate-float",
          variant === "hero"
            ? "bg-emerald-500/15 dark:bg-emerald-400/10"
            : variant === "cta"
            ? "bg-amber-400/20"
            : "bg-primary/10"
        )}
      />
      <div
        className={cn(
          "absolute -bottom-24 right-4 h-80 w-80 rounded-full blur-3xl animate-float",
          variant === "hero"
            ? "bg-amber-500/15 dark:bg-amber-400/10"
            : variant === "cta"
            ? "bg-emerald-300/15"
            : "bg-accent/10"
        )}
        style={{ animationDelay: "-3s", animationDuration: "8s" }}
      />
    </div>
  );
}
