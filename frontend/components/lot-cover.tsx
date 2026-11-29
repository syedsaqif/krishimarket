"use client";

import { useState } from "react";
import { Wheat, Leaf, Sprout } from "lucide-react";
import { resolveApiUrl } from "@/lib/api";
import type { Lot } from "@/lib/market-types";
import Image from "next/image";
import { cn } from "@/lib/utils";

export function LotCover({ lot }: { lot: Lot }) {
  const photo = typeof lot.image_url === "string" ? lot.image_url : "";
  const [loaded, setLoaded] = useState(false);
  const [failedPhoto, setFailedPhoto] = useState("");

  const Icon = /wheat|rice|grain|millet|maize/i.test(lot.commodity)
    ? Wheat
    : /leaf|spinach|cabbage/i.test(lot.commodity)
    ? Leaf
    : Sprout;

  return (
    <div className="lot-cover group/cover" aria-hidden="true">
      {photo && photo !== failedPhoto ? (
        <>
          {!loaded && <div className="absolute inset-0 shimmer-bg" />}
          <Image
            unoptimized
            fill
            sizes="(max-width: 640px) 100vw, 40vw"
            alt=""
            src={resolveApiUrl(photo)}
            onLoad={() => setLoaded(true)}
            onError={() => setFailedPhoto(photo)}
            className={cn(
              "object-cover transition-all duration-500",
              loaded ? "opacity-100" : "opacity-0"
            )}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-85" />
        </>
      ) : (
        <>
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,hsl(var(--primary)/0.14),transparent_65%)] opacity-75 transition-opacity duration-300 group-hover:opacity-100" />
          <Icon strokeWidth={1.1} className="relative z-10" />
        </>
      )}
    </div>
  );
}
