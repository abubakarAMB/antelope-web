# Antelope web

Next.js (App Router) + TypeScript. The landing page is built from `design/website-design/index.html` and the brand guide, with a real-time 3D layer (three.js) and scroll choreography (GSAP ScrollTrigger + Lenis).

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm run typecheck
```

## How the page is put together

- `app/page.tsx`: the page, composed from `components/sections/*`. Copy lives in `lib/content.ts`.
- `components/Experience.tsx`: client component that mounts the fixed WebGL canvas and the scroll layer (`lib/experience`). The page is fully readable without it, and there is a fallback when WebGL is unavailable.
- **Stacking.** Section backgrounds are static and paint *below* the fixed canvas; section content is positioned and paints *above* it. That's what lets one 3D box travel across the whole page. Don't add `position` or `z-index` to a `<section>` itself, or its background will cover the canvas.
- **Anchors.** `<Anchor kind="box" … />` marks a slot where the courier box should sit and its pose there (scale, flap opening, goods, seal). `lib/experience/stage.ts` projects the slot into the scene and blends between neighbouring anchors as you scroll. Move a slot in CSS and the box follows.
- **How it works** is the peak: `lib/experience/city.ts` is a 3D map rendered (scissored) into the pinned section. Scroll progress drives the four steps; thresholds are in `PHASES`.
- `prefers-reduced-motion`: no smooth scroll, no pinning, static final states.

## Brand rules kept

Navy, orange, purple and grey from the guide only; Poppins SemiBold/Regular; the flat logo is never rotated, tilted or shadowed (it is printed on the 3D box as packaging, as in the guide's mockups); the pattern is used as-is, only scaled. "41 minutes", "4827" and "Musa Ibrahim" are the design's illustrative order, not real data.

## Not wired yet

Waitlist sign-up, app store links, Help/FAQ/legal pages, and the vendors and riders pages (designs exist in `design/website-design/`).

## Deploy (Cloudflare Workers)

The site is a static export (`output: "export"` → `out/`) served as Workers static assets, configured in `wrangler.jsonc`.

```bash
npm run deploy     # next build && wrangler deploy
npm run preview    # build, then serve locally on the Workers runtime
```

Live: https://antelope-web.abubakarbalamusa1.workers.dev

If the site later needs server rendering or API routes, move to the OpenNext Cloudflare adapter (`@opennextjs/cloudflare`) instead of the static export.
