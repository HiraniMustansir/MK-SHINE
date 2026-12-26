# MK SHINE

**Powerful Cleaning, Lasting Freshness.**

MK SHINE makes cleaning products for homes, retail shops and commercial use, manufactured and marketed from Vasai (West), Maharashtra, India. This repository holds the brand's website: a one-page, scroll-driven catalogue where visitors explore the six products and contact the business by phone, WhatsApp or Instagram. Nothing is sold on the site.

![First screen of the MK SHINE website, with the rose floor cleaner](docs/screenshots/hero.jpg)

## Contents

- [The products](#the-products)
- [Who they are for](#who-they-are-for)
- [Contact MK SHINE](#contact-mk-shine)
- [The website](#the-website)
- [Run it on your computer](#run-it-on-your-computer)
- [Change the content](#change-the-content)
- [Put it online with Vercel](#put-it-online-with-vercel)
- [How the code is organised](#how-the-code-is-organised)

## The products

| Product | Variant | Category | Pack sizes |
| --- | --- | --- | --- |
| [Floor Cleaner](#floor-cleaner-rose-fragrance) | Rose Fragrance | Floor care | 1 L, 5 L |
| [Milky Floor Cleaner](#milky-floor-cleaner-lemon-fragrance) | Lemon Fragrance | Floor care | 1 L, 5 L |
| [Milky Floor Cleaner](#milky-floor-cleaner-rose-fragrance) | Rose Fragrance | Floor care | 1 L, 5 L |
| [Dish Wash Gel](#dish-wash-gel-lemon-fragrance) | Lemon Fragrance | Dishwashing | 1 L, 5 L |
| [Toilet Cleaner](#toilet-cleaner-extra-power) | Extra Power | Bathroom and toilet | 500 ml, 1 L, 5 L |
| [Liquid Soap](#liquid-soap-aqua-fragrance) | Aqua Fragrance | Hand hygiene | 1 L, 5 L |

The full [product catalogue (PDF)](public/catalogue.pdf) can also be downloaded from the site.

### Floor Cleaner, Rose Fragrance

<img src="public/products/rose-floor-5l.webp" alt="Floor Cleaner, Rose Fragrance" height="220" align="right">

A rose-fragranced liquid floor cleaner for regular cleaning of household and commercial floors. Leaves a refreshing fragrance after mopping.

- Extra shine
- For use on all floors
- Removes stains and odours
- Refreshing rose fragrance

**Suitable for:** Homes, shops, offices and other floor areas.<br>
**Pack sizes:** 1 L and 5 L.

<br clear="both">

### Milky Floor Cleaner, Lemon Fragrance

<img src="public/products/milky-lemon-floor-5l.webp" alt="Milky Floor Cleaner, Lemon Fragrance" height="220" align="right">

A milky floor cleaner with a fresh lemon fragrance, made for everyday mopping across different floor types.

- For use on all floors
- Removes stains and odours
- Fresh lemon fragrance

**Suitable for:** Homes, shops, offices and other floor areas.<br>
**Pack sizes:** 1 L and 5 L.

<br clear="both">

### Milky Floor Cleaner, Rose Fragrance

<img src="public/products/milky-rose-floor-5l.webp" alt="Milky Floor Cleaner, Rose Fragrance" height="220" align="right">

A milky floor cleaner with a rose fragrance, suitable for daily floor cleaning at home and in commercial spaces.

- Extra shine
- For use on all floors
- Removes stains and odours
- Refreshing rose fragrance

**Suitable for:** Homes, shops, offices and other floor areas.<br>
**Pack sizes:** 1 L and 5 L.

<br clear="both">

### Dish Wash Gel, Lemon Fragrance

<img src="public/products/dish-wash-gel-5l.webp" alt="Dish Wash Gel, Lemon Fragrance" height="220" align="right">

A lemon-fragranced dishwashing gel for cleaning utensils and kitchenware, in a practical pack for kitchens of every size.

- Gentle on hands
- Lemon fragrance
- For utensils and kitchenware

**Suitable for:** Home kitchens, restaurants and caterers.<br>
**Pack sizes:** 1 L and 5 L.

<br clear="both">

### Toilet Cleaner, Extra Power

<img src="public/products/toilet-cleaner-1l.webp" alt="Toilet Cleaner, Extra Power" height="220" align="right">

A toilet cleaner in an angled-neck bottle, made for a total clean and for removing tough stains.

- Extra power formula
- Total clean
- Removes tough stains

**Suitable for:** Toilets in homes, offices, hotels and housing societies.<br>
**Pack sizes:** 500 ml, 1 L and 5 L.

<br clear="both">

### Liquid Soap, Aqua Fragrance

<img src="public/products/aqua-soap-5l.webp" alt="Liquid Soap, Aqua Fragrance" height="220" align="right">

A liquid hand soap with a fresh aqua fragrance, for use at homes and in professional washrooms.

- Gentle on hands
- pH balanced and moisturising
- Long-lasting fragrance
- For home and professional use

**Suitable for:** Homes, offices, hotels and commercial washrooms.<br>
**Pack sizes:** 1 L and 5 L.

<br clear="both">

## Who they are for

- Supermarkets and retail shops
- Wholesalers and distributors
- Hotels, restaurants and caterers
- Offices and commercial establishments
- Housing societies
- Housekeeping contractors
- Individual household customers

## Contact MK SHINE

For product enquiries and business orders:

- **Phone:** [+91 72760 97194](tel:+917276097194)
- **WhatsApp:** [message +91 72760 97194](https://wa.me/917276097194)
- **Instagram:** [@mkshine.official](https://www.instagram.com/mkshine.official/)
- **Area:** Vasai (West), Maharashtra

## The website

| | |
| --- | --- |
| ![The product range on a shelf](docs/screenshots/range.jpg) | ![Details of the toilet cleaner, with pack sizes](docs/screenshots/product.jpg) |
| **Range:** all six products, filtered by category | **Product details:** features, uses and pack sizes |

| | | |
| --- | --- | --- |
| ![First screen on a phone](docs/screenshots/phone-hero.jpg) | ![Range on a phone](docs/screenshots/phone-range.jpg) | ![Contact section on a phone](docs/screenshots/phone-contact.jpg) |

From top to bottom, the page has:

1. **First screen.** One product at a time in a pool of light, with petals, lemons or water drops around it. Visitors can swipe, use the arrow keys or pick a product. Phones show all six products in one row.
2. **Six product scenes.** The bottle stays on screen while each product's colour blends into the next.
3. **Range.** Every product on a shelf. Clicking one opens its details.
4. **About** and **who the products are for.**
5. **Contact.** The six packs stand behind a steamed-up window that visitors can wipe clear (one long finger glide clears all of it), next to the call and WhatsApp buttons.

Also included:

- **A link for each product**, such as `/?product=toilet-cleaner-extra-power`, with its own preview picture for WhatsApp and other apps.
- **WhatsApp messages** already filled in with the product's name.
- **Accessibility:** keyboard control, visible focus and text checked for contrast. Visitors who turn off animations get a still version with the same content.
- **Fallbacks:** the content can still be read without WebGL or JavaScript.
- **Search:** page descriptions, a sitemap and structured data.

### Built with

[Next.js](https://nextjs.org) 16, [React](https://react.dev) 19, TypeScript, [Tailwind CSS](https://tailwindcss.com) 4, [GSAP](https://gsap.com) for animation, [Lenis](https://lenis.dev) for smooth scrolling and [Three.js](https://threejs.org) for the moving liquid. There is no database.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.9 or newer.

```bash
git clone https://github.com/HiraniMustansir/MK-SHINE.git
cd MK-SHINE
npm install
npm run dev
```

Open http://localhost:3000. Changes show up as you save them.

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the site while you edit it |
| `npm run build` | Makes the fast version that goes online |
| `npm start` | Runs that fast version; build first |
| `npm run typecheck` | Checks the code for type errors |

## Change the content

| What | Where |
| --- | --- |
| Phone, WhatsApp, Instagram, area | `content/site.ts` |
| Product names, text, sizes, photos | `content/products.ts` |
| Pack photos | `public/products/` |
| Catalogue PDF | `public/catalogue.pdf` |
| Pictures shown when a link is shared | `public/share/`, one per product, 1200 × 630 |
| Floating petals, lemons, drops | `public/float/`, matched to products in `lib/floats.ts` |
| Colours | top of `app/globals.css` and `toneHex` in `lib/liquid.ts`; keep both the same |
| Fonts | `app/layout.tsx` (Sofia Sans; Lobster Two only for the tinted words of the first scene) |

If the number ever leaves WhatsApp, set `whatsappEnabled` to `false` in `content/site.ts`.

## Put it online with Vercel

1. In Vercel, choose **Add New > Project** and import this repository.
2. Keep the settings Vercel suggests; it recognises Next.js. Press **Deploy**.
3. When you have your own domain, add it under the project's **Settings > Domains**.
4. Under **Settings > Environment Variables**, set `NEXT_PUBLIC_SITE_URL` to the full address, such as `https://example.com`, and redeploy. Shared-link pictures, the sitemap and search results use it. Until then the site uses the address Vercel gives it.
5. Send a product link to yourself on WhatsApp to check its picture, then try the site and the call button on a real phone.

After that, every push to `main` updates the live site.

## How the code is organised

| Folder | What is in it |
| --- | --- |
| `app/` | The page, its layout, colours and styles, the "page not found" page and the sitemap |
| `scenes/` | One file for each section of the page |
| `components/` | Shared parts, such as the header, product panel and liquid background |
| `lib/` | Animation and helper code |
| `content/` | Product and contact details |
| `public/` | Pack photos, logo, sharing pictures and the catalogue PDF |
| `docs/` | The full specification (`PRD.md`) and the pictures in this file |
| `reference/` | Original photos and logo, kept for reference and not used by the site |

The main animation files:

- `components/LiquidCanvas.tsx` and `lib/liquid-renderer.ts`: the one liquid behind every scene.
- `lib/flood-stage.ts`: the six pinned products.
- `lib/scene-motion.ts`: starts the shelf, About, contact and heading motion (`lib/rise-motion.ts`).
- `lib/steam.ts`: the steamed-up window in the contact scene; it draws the packs where `scenes/Contact.tsx` places them.
- `lib/hero-motion.ts`: the hero pack that follows the pointer and the petals, lemons and drops around it.
- `lib/panel-motion.ts`: the product panel.

## Rights

The MK SHINE name, logo, labels and product photos belong to MK SHINE. No open-source licence has been added to this repository.
