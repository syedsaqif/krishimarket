import { Wheat, Leaf, Sprout } from "lucide-react";
import { resolveApiUrl } from "@/lib/api";
import type { Lot } from "@/lib/market-types";
import Image from "next/image";

export function LotCover({ lot }: { lot: Lot }) {
  const photo = typeof lot.image_url === "string" ? lot.image_url : "";
  const Icon = /wheat|rice|grain|millet|maize/i.test(lot.commodity) ? Wheat
    : /leaf|spinach|cabbage/i.test(lot.commodity) ? Leaf : Sprout;
  return <div className="lot-cover" aria-hidden="true">
    {photo ? <Image unoptimized fill sizes="(max-width: 640px) 100vw, 40vw" alt="" src={resolveApiUrl(photo)} /> : <Icon strokeWidth={0.8} />}
  </div>;
}
