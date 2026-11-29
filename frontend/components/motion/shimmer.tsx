import { cn } from "@/lib/utils";

/**
 * Premium shimmer skeleton with a directional light sweep.
 */
export function Shimmer({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative overflow-hidden rounded-md bg-muted/80 shimmer-bg",
        className
      )}
    />
  );
}
