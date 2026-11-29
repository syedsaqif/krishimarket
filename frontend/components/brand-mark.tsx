import Image from "next/image";
import icon from "@/app/icon.svg";

export function BrandMark({ size }: { size: number }) {
  return <Image src={icon} alt="" width={size} height={size} className="shrink-0" />;
}
