# MK SHINE website PRD

Dec 26, 2026 · @Mustansir Hirani

A one-page, scroll-driven catalogue website for MK SHINE, the cleaning-products brand from Vasai (West), Maharashtra. Visitors explore six products and contact the owner; nothing is sold on the site.

## Build brief for Claude Code

You are the lead designer and front-end engineer on this site. Build it in the phases listed under Build phases, one at a time, and check each phase in a real browser before starting the next.

**The job.** A visitor should enjoy the first ten seconds, find any product in two actions, and reach the owner in one tap.

**Visitors.** Retail shops, wholesalers, hotels, caterers, offices, housing societies, housekeeping contractors and households. Expect mostly phones, often opened from a WhatsApp or Instagram link.

**Hard rules**

- No cart, checkout, prices, login, ratings, testimonials, client logos or statistics. None exist yet, so do not invent them.
- Use only the product facts in Catalogue data. Do not add claims such as “kills germs”, “eco-friendly” or “India’s best”.
- Use the supplied pack shots. Never redraw, regenerate or relabel a product with AI.
- All text is real HTML text. Nothing important lives only in a canvas or an image.
- Every animation has a reduced-motion version, and the site still reads properly if JavaScript fails.
- Take the reel’s behaviour, not its assets. Do not copy its brand, code, layout or artwork.

**Before you start.** Save this document as `docs/PRD.md` and unzip the asset pack into the project root, so pack shots land in `public/products/`. If something here is impossible or conflicts, say so and propose a fix instead of skipping it silently.

## What the reference reel does

The [reel](https://www.instagram.com/reel/DhYhMkBIdB0/) shows a protein-bar site with one idea: the product never leaves the screen, and scrolling changes the world around it.

| Moment in the reel | What happens | MK SHINE version |
| --- | --- | --- |
| Curved carousel | Seven bars sit on an arc over a pale background. The middle one is larger, with its flavour name in huge type | Six packs on an arc. The background takes the colour of the middle pack’s liquid |
| Numbered scenes | The page turns dark. One bar stays centred and rotates while outlined numerals 01 to 04, headlines and a side icon rail change | Six numbered scenes, one per product, each flooded by its own liquid |
| Line-up | The bars stand side by side on a dark surface | The full catalogue, filterable, with product detail on click |
| The drop | Bars fall from above into a branded pouch as you scroll | Bottles fall into a cleaning bucket, which becomes the contact section |

The extra idea that belongs only to MK SHINE is **the wipe**: the site opens behind a film of soap foam, and the visitor wipes it clean.

> **Changed after the first build, on request.** The first look felt childish. The site now follows a dark, lit-from-the-middle style with frosted glass, Galada headings and Inter text; the hero is one large pack that follows the pointer, with petals, lemons or drops around it. This replaces, below: the flat colour tokens, Archivo, the foam wipe, the outlined numerals, the pale scenes and the bucket. Copy, catalogue data, links, accessibility and speed targets still apply.
>
> **Changed again, on request.** The glass panels, pills, bubbles, outlined text and Galada headings are gone too: they looked machine-made. Headings are heavy Sofia Sans in sentence case, with Sofia Sans for text; Lobster Two is used only for the tinted words of the first scene. That scene follows the owner’s reference video (`cinematic.mp4`, not in the repository): the active product’s name is the headline, its 1 L bottle stands in a pool of light, and the slogan sits small at the bottom right; lists are plain type and hairlines. About shows the Aqua soap afloat in its own colour beside the words. The liquid behind every scene has visible, moving folds. The customer list is short and small. Contact is a steamed-up window at night with the six packs behind it, which the pointer wipes clear; it replaces the bucket and the separate footer.

## Design direction: liquid colour on a clean surface

MK SHINE’s strongest asset is the colour inside the bottles. The site itself stays navy and pale foam; all other colour comes from the active product’s liquid, which floods, ripples and drains as people scroll.

### Colour tokens

Text colours below were checked for contrast; use only the listed one on each liquid.

| Token | Hex | Use | Text on it | Contrast |
| --- | --- | --- | --- | --- |
| `navy` | #0A1E4A | Dark scenes, main text on light | White | 16:1 |
| `foam` | #EEF7FB | Light sections | Navy | 14.9:1 |
| `ring-red` | #C8442B | Logo ring colour; primary button only | White | 4.9:1 |
| `liquid-rose` | #D3145F | Floor Cleaner, Rose | White | 5.2:1 |
| `liquid-lemon` | #F4E04D | Milky Floor Cleaner, Lemon | Navy | 12:1 |
| `liquid-milk-rose` | #F5C6DA | Milky Floor Cleaner, Rose | Navy | 10.8:1 |
| `liquid-gel` | #E3B21C | Dish Wash Gel, Lemon | Navy | 8.2:1 |
| `liquid-power` | #1B2FB3 | Toilet Cleaner, Extra Power | White | 10:1 |
| `liquid-aqua` | #35AFDD | Liquid Soap, Aqua | Navy | 6.4:1 |

### Type

Use one variable family, **Archivo**, loaded with `next/font/google` and its width axis. Its wide, heavy italic echoes the slanted lettering in the MK SHINE logo.

| Role | Setting | Size |
| --- | --- | --- |
| Display | Width 125, weight 900, italic, line height 0.88, letter spacing -0.03em | `clamp(3rem, 11vw, 11rem)` |
| Section heading | Width 115, weight 800, line height 1 | `clamp(2rem, 5vw, 4.5rem)` |
| Body | Width 100, weight 450, line height 1.55, at most 62 characters a line | 17 to 19 px |
| Label and button | Width 100, weight 650, sentence case | 15 to 16 px |

Set display words in capitals only when they are product names, as on the labels. Everything else is sentence case.

### Surfaces and shapes

- Layouts are full-bleed. Avoid card boxes with borders, glass panels, purple gradients, glowing blobs and floating pill badges.
- Section edges are liquid surfaces: one wave path that settles flat, never a static decorative wave.
- Buttons are solid, 52 px high, radius 14 px. On hover, liquid rises inside the button from the bottom edge.
- Bottles sit on a soft contact shadow so they look placed, not pasted.
- Use the real logo. Until the original file arrives, set “MK SHINE” in the display style; do not use the logo crops from photos in the header.

## Page flow

The site is one page with six scenes. Each scene hands its product or its liquid to the next, so there are no hard cuts.

### Header, on every scene

- Left: logo, returns to top. Centre: Products, About, Contact. Right: “Enquire” button.
- It hides on scroll down and returns on scroll up. Its text colour follows the active liquid’s text colour.
- On phones: logo, menu button, and a fixed “Enquire” bar at the bottom that appears after scene 1 and hides in scene 6.

### Scene 1. The wipe and the carousel

**Layout.** Full screen. Six packs on a shallow arc, the active one centred at about 62% of screen height, its neighbours smaller, lower and turned inward. The product name runs behind the active pack in display type.

**Copy**

- H1: “Powerful Cleaning, Lasting Freshness.”
- Support line: “Cleaning products for homes, retail shops and commercial use.”
- Buttons: “See the range” (scrolls to scene 3) and “Enquire” (scrolls to scene 6).

**The wipe.** A foam film covers the pack area only, never the H1, header or buttons. Moving the cursor or a finger clears it with a squeegee-shaped brush, leaving a few drips. If nobody wipes within 2.5 seconds, or once 45% is cleared, or on first scroll, it slides off by itself. It plays once per session.

**The carousel.** Drag, swipe, arrow keys, or click a neighbour to rotate. The background liquid changes with a ripple that starts from the clicked pack. Autoplay moves one step every 4 seconds until the first interaction, and pauses off screen. Provide a visible pause button.

### Scene 2. Six floods

**Layout.** Pinned for six steps, one per product, on navy. The pack stands centre-right. An outlined numeral, 01 to 06, sits behind it. Product name and one line of copy sit left. A vertical rail of six liquid drops sits right and shows progress.

**Scroll.** The pack from scene 1 travels to its new spot without being remounted. In each step:

1. Liquid rises from the bottom edge to about 70% of the screen in the product’s colour.
2. The pack rocks and bobs as if floating, and its name slides in from the left, line by line.
3. Key features surface one at a time as bubbles that settle into a plain text list.
4. The liquid crests over the pack, the pack swaps behind the crest, and the level drops to reveal the next one.

**Clicks.** Clicking a drop in the rail jumps to that product. “View details” opens the product panel described in scene 3. A “Skip to all products” link is always visible in this scene.

### Scene 3. The range

**Layout.** Foam background. Heading: “Our range at a glance”. A filter row: All, Floor care, Dishwashing, Bathroom and toilet, Hand hygiene. All six products stand on one shared shelf line; three per row on desktop, two on tablet, one large plus a peek of the next on phones.

**Hover or focus.** The pack lifts 14 px and tilts toward the cursor, and its liquid pools under it as a puddle. The name and pack sizes stay visible at all times, not only on hover.

**Click.** The pack flies from the shelf into a full-height panel and its liquid fills the background. The panel shows name, fragrance, description, key features, suitable for, pack-size buttons and “Enquire about this product”. Choosing a size swaps the photo with a short drop-and-settle. Where that size has no photo, keep the current one and show “5 L pack shown”.

**Behaviour.** The URL becomes `?product=<slug>` so a product can be shared on WhatsApp. Back button, Escape and a close button all close the panel and return focus to the product clicked. Next and previous move through the range.

### Scene 4. About MK SHINE

**Layout.** Heading: “Everyday cleaning, made for every kind of customer.” Below it, the About copy in large type. Each line starts as an outline and fills with liquid as it reaches the middle of the screen.

**Copy**

- “MK SHINE offers cleaning products for retail, household and commercial use. The range covers floor care, dishwashing, toilet cleaning and liquid hand soap, with a choice of fragrances.”
- “Manufactured and marketed from Vasai (West), Maharashtra, MK SHINE is built to supply retailers, distributors and institutional buyers with simple, dependable cleaning products.”

### Scene 5. Who it is for

Seven full-width rows in section-heading type: Supermarkets and retail shops; Wholesalers and distributors; Hotels, restaurants and caterers; Offices and commercial establishments; Housing societies; Housekeeping contractors; Individual household customers.

Hovering or focusing a row runs a wet streak across it, left to right, in the next liquid colour. On phones the streak follows scroll. Rows are not links, so do not style them as links.

### Scene 6. The drop and contact

**Scroll.** On navy, an empty cleaning bucket stands centre-bottom. As the visitor scrolls, all six packs fall in from above, tumble, collide lightly and settle. Foam rises, spills over the rim and spreads until it fills the screen. The contact section appears on that foam.

Draw the bucket as an original SVG in navy and white with a red handle. It must look like a simple illustrated object, not a fake photo.

**Copy**

- Heading: “Business enquiries”
- Text: “Looking for a reliable cleaning-products supplier? Contact MK SHINE for product enquiries and business orders.”
- Actions: “Contact us” (calls +91 72760 97194), “Message on WhatsApp”, “Instagram @mkshine.official”

The WhatsApp message is pre-filled: “Hi MK SHINE, I would like to know more about \[product\].” Without a chosen product it says “your cleaning products”.

**Footer.** Logo, Vasai (West), Maharashtra, the three contact links, a “Download catalogue (PDF)” link and the copyright line.

## Catalogue data

These facts come from the MK SHINE catalogue PDF. Store them in `content/products.ts` exactly as written, in this order.

| No. | Slug | Name | Fragrance or variant | Category | Sizes | Photos supplied | Liquid |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | `floor-cleaner-rose` | Floor Cleaner | Rose Fragrance | Floor care | 1 L, 5 L | 1 L, 5 L | `liquid-rose` |
| 02 | `milky-floor-cleaner-lemon` | Milky Floor Cleaner | Lemon Fragrance | Floor care | 1 L, 5 L | 1 L, 5 L | `liquid-lemon` |
| 03 | `milky-floor-cleaner-rose` | Milky Floor Cleaner | Rose Fragrance | Floor care | 1 L, 5 L | 5 L | `liquid-milk-rose` |
| 04 | `dish-wash-gel-lemon` | Dish Wash Gel | Lemon Fragrance | Dishwashing | 1 L, 5 L | 1 L, 5 L | `liquid-gel` |
| 05 | `toilet-cleaner-extra-power` | Toilet Cleaner | Extra Power | Bathroom and toilet | 500 ml, 1 L, 5 L | 500 ml, 1 L, 5 L | `liquid-power` |
| 06 | `liquid-soap-aqua` | Liquid Soap | Aqua Fragrance | Hand hygiene | 1 L, 5 L | 5 L | `liquid-aqua` |

### Product copy

**01 Floor Cleaner, Rose.** A rose-fragranced liquid floor cleaner for regular cleaning of household and commercial floors. Leaves a refreshing fragrance after mopping.

- Features: Extra shine; For use on all floors; Removes stains and odours; Refreshing rose fragrance
- Suitable for: Homes, shops, offices and other floor areas

**02 Milky Floor Cleaner, Lemon.** A milky floor cleaner with a fresh lemon fragrance, made for everyday mopping across different floor types.

- Features: For use on all floors; Removes stains and odours; Fresh lemon fragrance
- Suitable for: Homes, shops, offices and other floor areas

**03 Milky Floor Cleaner, Rose.** A milky floor cleaner with a rose fragrance, suitable for daily floor cleaning at home and in commercial spaces.

- Features: Extra shine; For use on all floors; Removes stains and odours; Refreshing rose fragrance
- Suitable for: Homes, shops, offices and other floor areas

**04 Dish Wash Gel, Lemon.** A lemon-fragranced dishwashing gel for cleaning utensils and kitchenware, in a practical pack for kitchens of every size.

- Features: Gentle on hands; Lemon fragrance; For utensils and kitchenware
- Suitable for: Home kitchens, restaurants and caterers

**05 Toilet Cleaner, Extra Power.** A toilet cleaner in an angled-neck bottle, made for a total clean and for removing tough stains.

- Features: Extra power formula; Total clean; Removes tough stains
- Suitable for: Toilets in homes, offices, hotels and housing societies

**06 Liquid Soap, Aqua.** A liquid hand soap with a fresh aqua fragrance, for use at homes and in professional washrooms.

- Features: Gentle on hands; pH balanced and moisturising; Long-lasting fragrance; For home and professional use
- Suitable for: Homes, offices, hotels and commercial washrooms

### Pack shots

Eleven transparent cutouts were made from the owner’s photos, each as PNG and WebP. Use the first file listed as the default image.

| Product | Files in `public/products/` |
| --- | --- |
| 01 | `rose-floor-5l`, `rose-floor-1l` |
| 02 | `milky-lemon-floor-5l`, `milky-lemon-floor-1l` |
| 03 | `milky-rose-floor-5l` |
| 04 | `dish-wash-gel-5l`, `dish-wash-gel-1l` |
| 05 | `toilet-cleaner-1l`, `toilet-cleaner-500ml`, `toilet-cleaner-5l` |
| 06 | `aqua-soap-5l` |

The files are 523 to 1,003 px tall. `milky-rose-floor-5l` and `aqua-soap-5l` came from the PDF and are the smallest, so cap those two at 480 CSS px tall until better photos arrive. Never enlarge any file beyond its own pixel height.

## Motion and interaction

Everything moves like liquid or like a filled bottle: quick to start, slow to settle, with weight. Nothing simply fades up.

| Motion | Duration | Ease |
| --- | --- | --- |
| Button and link feedback | 160 to 220 ms | `power2.out` |
| Carousel step | 800 ms | `power3.inOut` |
| Liquid colour change | 900 ms | `power2.inOut` |
| Pack into detail panel | 700 ms | `expo.out` |
| Pack settle after a move | 1,100 ms | `elastic.out(1, 0.6)` at low amplitude |
| Scroll-driven scenes | Tied to scroll, `scrub: 0.8` | `none` |

### How packs move in 3D

The pack shots are front views only, so packs turn within 24 degrees either side using CSS 3D, with a highlight sliding across them. For a “full spin” between products, turn to 70 degrees, swap the image while the liquid crest covers it, then turn in from -70 degrees. Never show a mirrored or blank back.

A true 360-degree spin like the reel’s needs 3D models. Build a `PackStage` component whose props do not depend on the image format, so a GLB model can replace a cutout later.

### Scroll rules

- Scene 2 pins for 6 screen heights on desktop and 4.5 on phones. Scene 6 pins for 1.8 and 1.2.
- Lenis smooths wheel scrolling only. Touch scrolling stays native.
- Never trap or reverse the scroll, and never require a scroll animation to finish before a link works.
- Header links jump straight to the scene in at most 1 second.

### Phones

- Layouts are redesigned, not shrunk: in scene 2 the pack takes the top 55% and text the lower 45%.
- There is no custom cursor on any device. Tilt effects on phones follow scroll, not the gyroscope.
- Use `svh` units so the browser bar does not cause jumps, and respect safe-area insets.

### Reduced motion

When `prefers-reduced-motion` is set, remove pinning, the foam film, autoplay, tumbling and smooth scrolling. Scene 2 becomes six normal sections with solid liquid backgrounds, and scene 6 shows the packs already in the bucket. All content stays.

## Technical build

The page is server-rendered HTML with one shared canvas behind it. Packs and text stay in the page itself, which keeps them sharp, searchable and accessible.

| Need | Choice | Current on npm, 26 Dec 2026 |
| --- | --- | --- |
| Framework | Next.js App Router, TypeScript strict | 16.5.3 |
| Styling | Tailwind CSS, tokens as CSS variables | 4.3.5 |
| Animation | GSAP with ScrollTrigger, Flip, SplitText, Observer; `@gsap/react` | 3.15.1 |
| Smooth wheel | Lenis, driven by the GSAP ticker | 1.3.32 |
| Liquid | Three.js, one full-screen shader plane | 0.188.0 |
| Drop physics | Pre-computed GSAP keyframes | No physics library |

Install the current versions and check each library’s documentation before using its API. Do not add a component kit or a second animation library.

### Structure

```
app/            layout.tsx, page.tsx, sitemap.ts, robots.ts, opengraph-image.tsx
components/     Header, EnquireBar, ProductPanel, PackStage, LiquidCanvas, FoamWipe
scenes/         Hero, Floods, Range, About, Audience, Drop
content/        products.ts, site.ts
lib/            motion.ts, whatsapp.ts
public/         products/, catalogue.pdf
```

- `content/site.ts` holds phone, WhatsApp number, Instagram handle and a `whatsappEnabled` switch, so contact details change in one place.
- One `LiquidCanvas` serves every scene. Scenes send it a colour, level and turbulence; they never create their own canvas.
- Create GSAP code inside `useGSAP` with a scope, so animations clean up. Use `gsap.matchMedia` for desktop, phone and reduced-motion versions.
- If WebGL is missing or slow, replace the canvas with a CSS colour and one animated SVG wave.

### Performance budget

Test on a mid-range Android phone or a throttled mobile profile.

| Measure | Target |
| --- | --- |
| Largest Contentful Paint | Under 2.5 s |
| Interaction to Next Paint | Under 200 ms |
| Cumulative Layout Shift | Under 0.05 |
| JavaScript for first load, compressed | Under 180 KB; load Three.js after first paint |
| Images before scrolling | Under 500 KB |
| Scroll animation | No sustained drop below 50 fps |

- The H1 and active pack appear immediately. There is no loading screen.
- Cap canvas pixel ratio at 1.5 on phones, and stop rendering when it is off screen or the tab is hidden.
- Animate only `transform`, `opacity` and shader values. Do not animate blur filters.

### Search and sharing

- Title: “MK SHINE | Floor, dish, toilet and hand cleaning products, Vasai”. Write one unique meta description.
- Add Organization structured data with only the known facts: name, phone, area and Instagram. Do not mark products with prices, offers or reviews.
- Each `?product=` link gets its own title, description and share image, with the canonical URL pointing to the home page.

### Accessibility

Meet WCAG 2.2 AA. Everything works by keyboard, focus is always visible, touch targets are at least 44 px, the product panel is a proper dialog with trapped focus, and decorative canvases are hidden from screen readers. Splitting a heading for animation must not change how it is read aloud.

## Supabase, Git and Vercel

**Launch without a database.** Six products that rarely change belong in `content/products.ts`; the site is faster and nothing can go down. Add Supabase only if the owner wants to edit products himself or collect enquiries through a form.

### Git and Vercel

1. Create an empty GitHub repository and give Claude Code its URL. Work on branches and merge to `main` by pull request.
2. Import the repository in Vercel. Each branch gets a preview link; `main` is the live site.
3. Set `NEXT_PUBLIC_SITE_URL` in Vercel to the final domain.
4. Check the current Vercel plan terms before launch, because this is a business site.

### Optional phase: Supabase

Build this only when asked. It adds two tables; the owner edits products in the Supabase Table Editor, so no admin panel is needed.

```sql
create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  position int not null,
  name text not null,
  variant text not null,
  category text not null,
  description text not null,
  features text[] not null default '{}',
  suitable_for text not null,
  sizes text[] not null default '{}',
  images jsonb not null default '{}',
  liquid text not null,
  is_published boolean not null default false
);

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 100),
  phone text not null check (char_length(phone) between 8 and 20),
  business text check (char_length(business) <= 150),
  product_slug text,
  message text check (char_length(message) <= 1000)
);

alter table public.products enable row level security;
alter table public.enquiries enable row level security;

grant select on public.products to anon;
create policy "Published products are public"
  on public.products for select to anon using (is_published);

revoke all on public.enquiries from anon, authenticated;
grant insert on public.enquiries to service_role;
```

- Enquiries are saved only by a Next.js server action using the secret key, after validation, a hidden spam field and a rate limit. Visitors can never read the table.
- The form states why the phone number is collected and links to a short privacy note.
- Keep `content/products.ts` as the fallback if Supabase cannot be reached.

| Variable | Where it may be used |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Browser and server |
| `NEXT_PUBLIC_SUPABASE_URL` | Browser and server |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Browser and server |
| `SUPABASE_SECRET_KEY` | Server only; never in Git, chat or this document |

Commit an `.env.example` with names only. Enter real values in `.env.local` and in Vercel’s settings.

## Build phases

Give Claude Code one phase at a time: “Read `docs/PRD.md`. Build phase 1 only, check it in the browser at 390 px and 1440 px wide, show me screenshots, then stop.”

1. **Static site.** Tokens, type, all six scenes with final copy and packs, product panel, contact links. No animation. It must already look finished.
2. **Liquid and hero.** `LiquidCanvas`, carousel, foam wipe, colour changes.
3. **Floods.** The pinned six-product scene, the hand-over from the hero, and the drop rail.
4. **Range and panel motion.** Hover pools, the pack flight, size swaps, shareable links.
5. **About, audience and drop.** Text fill, wet streaks, bucket finale.
6. **Polish and launch.** Phone tuning, reduced motion, performance, accessibility, search, Vercel deploy.
7. **Optional.** Supabase, then 3D models.

### Acceptance checks

- [ ] All six products match Catalogue data word for word, with correct sizes and photos.
- [ ] A first-time visitor on a phone can open any product within two actions and reach the owner in one tap.
- [ ] Call, WhatsApp and Instagram links open the right destination on a real phone.
- [ ] A shared `?product=` link opens that product, and Back closes it.
- [ ] Scrolling fast, scrolling backwards, resizing and rotating the phone never leave a scene stuck or blank.
- [ ] The site is complete with reduced motion on, and with WebGL off.
- [ ] The performance targets are met on the live preview, not only on a laptop.
- [ ] Keyboard-only use works from header to footer.
- [ ] No console errors, placeholder text, invented claims or prices appear anywhere.

## Questions for the owner

Phase 1 can start now. These need answers before launch.

- [x] The Instagram handle is `mkshine.official`. The owner confirmed the catalogue spelling was a typing mistake; the PDF is corrected.
- [x] 7276097194 is on WhatsApp. Confirmed by the owner.
- [x] Original logo received (1024 px JPG). It is in `reference/logo-original.jpg`; the site uses transparent cut-outs of it.
- [ ] Is the 5 L “Dish Wash Liquid” still sold? It appears in one photo with an older logo but not in the catalogue, so it is left out.
- [ ] Can he photograph the 1 L Milky Floor Cleaner Rose and 1 L Liquid Soap, and reshoot both 5 L packs? Plain white background, daylight, camera level with the label.
- [ ] What is the exact business name? Labels say “MK Shine”, “MK’s Shine” and “MK Shines”.
- [ ] What safety and usage directions apply to the toilet cleaner? The site should show them, in the owner’s approved wording.
- [ ] Which domain name will be used?
