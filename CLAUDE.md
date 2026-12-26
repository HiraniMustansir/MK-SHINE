# MK SHINE website

Scroll-driven catalogue site for a cleaning-products brand. No selling on the site.

The full spec is `docs/PRD.md`. Read it before any work; it wins over your own assumptions.

## Working rules

- Build one phase at a time from "Build phases" in the PRD, then stop and show the result.
- Check every phase in a real browser at 390 px and 1440 px wide before calling it done. If you have no browser tool, say so.
- Product facts come only from "Catalogue data" in the PRD. Never invent claims, prices, reviews or numbers.
- Use the pack shots in `public/products/` as they are. `reference/` is for looking only; never import from it.
- Every animation needs a reduced-motion version and must clean up on unmount.
- Check current library docs before using an API.
- Work on a branch per phase. Ask before pushing, deploying or adding a dependency the PRD does not list.
- Never commit `.env.local` or print secret keys.
- Do not add Supabase until asked.
