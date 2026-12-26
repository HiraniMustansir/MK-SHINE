# MK SHINE website

One-page catalogue site. Next.js, GSAP, Lenis and Three.js. The full spec is in `docs/PRD.md`.

## Run it

```bash
npm install
npm run dev                      # while editing, http://localhost:3000
npm run build && npm start       # the real, fast version
npm run typecheck
```

## Change something

| What | Where |
| --- | --- |
| Phone, WhatsApp, Instagram, area | `content/site.ts` |
| Product names, text, sizes, photos | `content/products.ts` |
| Pack photos | `public/products/` |
| Catalogue PDF | `public/catalogue.pdf` |
| Pictures shown when a link is shared | `public/share/`, one per product, 1200 × 630 |
| Floating petals, lemons, drops | `public/float/`, matched to products in `lib/floats.ts` |
| Colours | top of `app/globals.css` and `toneHex` in `lib/liquid.ts`; keep both the same |
| Hall picture in About | `public/scene/` (rendered for this site; wide and tall versions) |
| Fonts | `app/layout.tsx` (Sofia Sans Extra Condensed for headings, Sofia Sans for text) |

If the number ever leaves WhatsApp, set `whatsappEnabled` to `false` in `content/site.ts`.

## How the motion is put together

- `components/LiquidCanvas.tsx` and `lib/liquid-renderer.ts`: the one liquid behind every scene.
- `lib/flood-stage.ts`: the six pinned products.
- `lib/scene-motion.ts`: starts the shelf, About, customers and contact motion.
- `lib/steam.ts`: the steamed-up window in the contact scene; it draws the packs where `scenes/Contact.tsx` places them.
- `lib/hero-motion.ts`: the hero pack that follows the pointer and the petals, lemons and drops around it.
- `lib/panel-motion.ts`: the product panel.

With reduced motion, no WebGL or no JavaScript, the page shows the same content without the movement.

## Put it online (Vercel)

1. Push this repository to GitHub and import it in Vercel. No build settings need changing.
2. Add the domain in Vercel.
3. Set `NEXT_PUBLIC_SITE_URL` to the full address, such as `https://example.com`, and redeploy. Shared-link
   pictures, the sitemap and search results use it. Until then Vercel's own address is used.
4. Send a product link to yourself on WhatsApp and check its picture, then test on a real Android phone.
