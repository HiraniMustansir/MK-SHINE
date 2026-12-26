import Image from "next/image";
import { site } from "@/content/site";

/** The owner's logo, cut from its navy square. The small file is for the header. */
export function Logo({ small, className = "" }: { small?: boolean; className?: string }) {
  const [src, width, height] = small ? ["/logo-small.webp", 192, 190] as const : ["/logo.webp", 640, 635] as const;
  return (
    <Image src={src} width={width} height={height} alt={site.name} loading={small ? "eager" : "lazy"} className={className} unoptimized />
  );
}
