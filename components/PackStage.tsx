import Image from "next/image";
import type { Product, Size } from "@/content/products";

type Props = {
  product: Product;
  /** Pack size to show. Without a photo of it, the default pack is shown. */
  size?: Size;
  /** Load at once instead of when near the screen. */
  eager?: boolean;
  /** Purely visual repeat of a pack that is already named nearby. */
  decorative?: boolean;
  shadow?: boolean;
  /** A highlight that slides across the pack as it turns (reads `--turn`). */
  gloss?: boolean;
  className?: string;
};

/**
 * One pack, standing on its contact shadow. Set `--pack-h` on a parent for its height.
 * Callers name a product and size, never a file, so a 3D model can replace the cutout later.
 */
export function PackStage({ product, size, eager, decorative, shadow = true, gloss, className = "" }: Props) {
  const pack = product.packs.find((p) => p.size === size) ?? product.packs[0];
  return (
    <span
      className={`pack ${className}`}
      data-shadow={shadow ? "on" : "off"}
      style={{ "--pack-max": `${pack.maxHeight}px` } as React.CSSProperties}
    >
      <Image
        src={pack.src}
        width={pack.width}
        height={pack.height}
        alt={decorative ? "" : `MK SHINE ${product.name}, ${product.variant}, ${pack.size} pack`}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        draggable={false}
        unoptimized
      />
      {gloss && (
        <span aria-hidden="true" className="pack-gloss" style={{ maskImage: `url(${pack.src})` }}>
          <span />
        </span>
      )}
    </span>
  );
}
