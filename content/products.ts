export type Liquid = "rose" | "lemon" | "milk-rose" | "gel" | "power" | "aqua";
export type Size = "500 ml" | "1 L" | "5 L";
export type Category = "Floor care" | "Dishwashing" | "Bathroom and toilet" | "Hand hygiene";

export type Pack = {
  size: Size;
  src: string;
  width: number;
  height: number;
  /** Tallest this file may be shown, in CSS px. */
  maxHeight: number;
};

export type Product = {
  no: string;
  slug: string;
  name: string;
  variant: string;
  category: Category;
  sizes: Size[];
  /** The first pack is the default image. */
  packs: [Pack, ...Pack[]];
  liquid: Liquid;
  description: string;
  features: string[];
  suitableFor: string;
};

function pack(file: string, size: Size, width: number, height: number, maxHeight = height): Pack {
  return { size, src: `/products/${file}.webp`, width, height, maxHeight };
}

export const categories: Category[] = ["Floor care", "Dishwashing", "Bathroom and toilet", "Hand hygiene"];

export const products: Product[] = [
  {
    no: "01",
    slug: "floor-cleaner-rose",
    name: "Floor Cleaner",
    variant: "Rose Fragrance",
    category: "Floor care",
    sizes: ["1 L", "5 L"],
    packs: [pack("rose-floor-5l", "5 L", 678, 1003), pack("rose-floor-1l", "1 L", 356, 990)],
    liquid: "rose",
    description:
      "A rose-fragranced liquid floor cleaner for regular cleaning of household and commercial floors. Leaves a refreshing fragrance after mopping.",
    features: ["Extra shine", "For use on all floors", "Removes stains and odours", "Refreshing rose fragrance"],
    suitableFor: "Homes, shops, offices and other floor areas",
  },
  {
    no: "02",
    slug: "milky-floor-cleaner-lemon",
    name: "Milky Floor Cleaner",
    variant: "Lemon Fragrance",
    category: "Floor care",
    sizes: ["1 L", "5 L"],
    packs: [pack("milky-lemon-floor-5l", "5 L", 577, 860), pack("milky-lemon-floor-1l", "1 L", 276, 800)],
    liquid: "lemon",
    description:
      "A milky floor cleaner with a fresh lemon fragrance, made for everyday mopping across different floor types.",
    features: ["For use on all floors", "Removes stains and odours", "Fresh lemon fragrance"],
    suitableFor: "Homes, shops, offices and other floor areas",
  },
  {
    no: "03",
    slug: "milky-floor-cleaner-rose",
    name: "Milky Floor Cleaner",
    variant: "Rose Fragrance",
    category: "Floor care",
    sizes: ["1 L", "5 L"],
    packs: [pack("milky-rose-floor-5l", "5 L", 346, 523, 480)],
    liquid: "milk-rose",
    description:
      "A milky floor cleaner with a rose fragrance, suitable for daily floor cleaning at home and in commercial spaces.",
    features: ["Extra shine", "For use on all floors", "Removes stains and odours", "Refreshing rose fragrance"],
    suitableFor: "Homes, shops, offices and other floor areas",
  },
  {
    no: "04",
    slug: "dish-wash-gel-lemon",
    name: "Dish Wash Gel",
    variant: "Lemon Fragrance",
    category: "Dishwashing",
    sizes: ["1 L", "5 L"],
    packs: [pack("dish-wash-gel-5l", "5 L", 659, 987), pack("dish-wash-gel-1l", "1 L", 308, 951)],
    liquid: "gel",
    description:
      "A lemon-fragranced dishwashing gel for cleaning utensils and kitchenware, in a practical pack for kitchens of every size.",
    features: ["Gentle on hands", "Lemon fragrance", "For utensils and kitchenware"],
    suitableFor: "Home kitchens, restaurants and caterers",
  },
  {
    no: "05",
    slug: "toilet-cleaner-extra-power",
    name: "Toilet Cleaner",
    variant: "Extra Power",
    category: "Bathroom and toilet",
    sizes: ["500 ml", "1 L", "5 L"],
    packs: [
      pack("toilet-cleaner-1l", "1 L", 393, 944),
      pack("toilet-cleaner-500ml", "500 ml", 346, 807),
      pack("toilet-cleaner-5l", "5 L", 567, 876),
    ],
    liquid: "power",
    description:
      "A toilet cleaner in an angled-neck bottle, made for a total clean and for removing tough stains.",
    features: ["Extra power formula", "Total clean", "Removes tough stains"],
    suitableFor: "Toilets in homes, offices, hotels and housing societies",
  },
  {
    no: "06",
    slug: "liquid-soap-aqua",
    name: "Liquid Soap",
    variant: "Aqua Fragrance",
    category: "Hand hygiene",
    sizes: ["1 L", "5 L"],
    packs: [pack("aqua-soap-5l", "5 L", 378, 560, 480)],
    liquid: "aqua",
    description:
      "A liquid hand soap with a fresh aqua fragrance, for use at homes and in professional washrooms.",
    features: [
      "Gentle on hands",
      "pH balanced and moisturising",
      "Long-lasting fragrance",
      "For home and professional use",
    ],
    suitableFor: "Homes, offices, hotels and commercial washrooms",
  },
];

export function findProduct(slug: string | string[] | null | undefined): Product | undefined {
  return products.find((p) => p.slug === slug);
}
