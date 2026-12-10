# Alkota UK: performance and SEO audit

Date: 9 December 2026
Scope: `github.com/PeteCurrey/alkotauk` at clone HEAD. Next.js 15.5.15, App Router, React 19, Tailwind 4, Supabase, framer-motion.
Measured against the quality floor in the `avorria-cinematic-sites` skill (`SKILL.md`, `references/scrub-pipeline.md` §14, `references/avorria-final-direction.md`).

Site size: 155 public page routes, 65 admin routes, 100+ API routes, 725 TS/TSX files.

## Scope note on branding

The skill's own precedence rule applies: "Where this file and a client's approved design disagree, the client's design wins on colour, type and imagery." Alkota's light canvas, orange accent, Work Sans 200/300/400 ramp, logo and layout language are the approved design and were left untouched, as instructed. Everything else in the house standard (quality floor, copy rules, truth gate, metadata, SEO, motion quality) was audited and applied.

---

## A. Findings: performance

### A1. Every public HTML response carries an uncached database round trip (critical)
`src/middleware.ts` runs on all paths except `_next/static`, `_next/image` and `favicon.ico`, and for any non-excluded path it calls `getMaintenanceMode()`, which does `fetch(..., { cache: 'no-store' })` against Supabase REST. That means:
- One extra Supabase round trip in front of every page view, added directly to TTFB and therefore to LCP.
- The matcher also swallows `/sitemap.xml`, `/robots.txt`, `/assets/*`, `/og-image.jpg` and every other static file that contains a dot (the `pathname.includes('.')` guard only skips the *maintenance check*, not the middleware invocation itself).

### A2. 62 public routes are `force-dynamic` (high)
`export const dynamic = 'force-dynamic'` appears 62 times, including catalogue pages that change rarely: `parts-attachments/*` (14 routes), `chemicals/*` (6), `shop`, `wash-plant/projects`. These are rendered per request with no CDN caching, so each visit pays full server render plus Supabase latency. A further 33 routes set `revalidate = 0`, which is the same thing.

### A3. 65 admin pages are prerendered at build time (high)
None of the 65 `src/app/admin/**/page.tsx` files set a route segment config, so Next attempts static prerender of private, database-backed pages. Two consequences: build time scales with admin surface, and a Supabase hiccup fails the whole build. This reproduced here: the baseline build aborted at `Generating static pages (289/579)` with `Error occurred prerendering page "/admin/attachments"` → `Supabase env vars are not set`.

### A4. 95 MB of unoptimised source imagery (high)
`public/assets` is 95 MB. 15 product PNGs are 1.4 MB each; 8 industry PNGs are 1.6–1.9 MB each; `public/logo.png` is 660 KB; `alkota-flame-logo.png` is 660 KB. Two 10 MB MP4s sit in `public/assets/video*`. Only 6 WebP/AVIF files exist against 68 PNG/JPG. `next.config.ts` does not declare `images.formats`, so the optimiser falls back to its default rather than an explicit AVIF-first chain.

### A5. 31 raw `<img>` tags, 12 of them on public routes (medium)
No optimisation, no responsive `srcset`, no intrinsic dimensions, so each is a CLS and bandwidth risk: `industrial/page.tsx`, `industrial/wash-installations`, `industrial/containerised`, `applications/[slug]`, `blog`, `blog/[slug]`, `attachments` (×3), `TrailersSection`, `MachineMatch`, `MachineEcosystemSection`.

### A6. Three public pages hotlink a placeholder from the old live site (medium)
`industrial/page.tsx`, `industrial/wash-installations/page.tsx` and `industrial/containerised/page.tsx` all render the identical image `https://alkota.co.uk/assets/custom-build-C4FaO6d5.png` with three different alt texts ("Industrial Installation", "Central Plant Room", "Containerised Hub"). `applications/[slug]` and `MachineMatch` fall back to `https://alkota.co.uk/assets/hot-water-pressure-washer-DHE0Q-_H.png`. This is a cross-origin request on the critical path and, by the skill's law zero, a "replace later" placeholder presented as real content.

### A7. A 1,104-line client component ships on every page (medium)
`src/components/Navigation.tsx` is `'use client'`, 1,104 lines, and carries the full mega-menu dataset plus framer-motion and 13 lucide icons. It is rendered by every page. The root layout also wraps all traffic in four client context providers (`SessionProvider`, `CartProvider`, `PartsRequestProvider`, `ComparisonProvider`) plus three always-mounted drawers (`PartsRequestDrawer`, `CartDrawer`, `ComparisonDock`), so commerce JS loads on editorial pages that cannot use it.

### A8. Ambient animations never pause (low)
`globals.css` defines four infinite keyframe loops (`ambient-zoom` 20s, `flag-wind-wave` 14s, two `breathe-*`). They respect `prefers-reduced-motion`, which is good, but they keep running off-screen and on hidden tabs. The skill requires pausing on `visibilitychange` and off-screen.

### A9. Build safety nets are switched off (low)
`next.config.ts` sets `eslint.ignoreDuringBuilds: true` and `typescript.ignoreBuildErrors: true`. Type and lint errors ship silently. Not changed here (turning them on mid-audit would block deploys until the backlog is cleared), but it should be scheduled.

### A10. Edge bundle pulls Node-only code (low)
The build warns that `next-auth`/`@auth/core`/`jose` and `bcryptjs` use `CompressionStream`, `crypto` and `setImmediate`, which are unsupported in the Edge runtime, via `src/auth.ts` imported by `src/middleware.ts`. It compiles, but it bloats the middleware bundle that runs on every request.

---

## B. Findings: SEO

### B1. 17 public routes shipped with no title or description (critical)
Neither the page nor its segment layout exported `metadata` or `generateMetadata`, so they inherited the root title verbatim. Most are `'use client'` pages, which cannot export metadata at all:
`parts`, `parts/request`, `parts/[slug]`, `parts/machine/[slug]`, `parts-washers`, `parts-attachments/finder`, `maintenance`, `configurator`, `shop/[slug]`, `industrial/wash-installations`, `industrial/mat-wash-plants`, `industrial/brief`, `industrial/containerised`, `support/manuals`, `machines/trailers`, `machines/wash-plants`, `machines/trailers/configure`.

### B2. No Open Graph or Twitter card defaults (high)
The root `metadata` has `metadataBase`, title, description and icons only. 60 of 155 pages set `openGraph` individually; exactly one file sets `twitter`. Shares of the remaining ~95 pages render with no image and no card type. `public/og-image.jpg` exists and was unreferenced.

### B3. Organization and WebSite schema only on the homepage (high)
The JSON-LD graph lives inside `src/app/page.tsx`, so entity data is absent from the other 154 routes. 23 files carry JSON-LD in total (product, article, FAQ, case-study, breadcrumb), which is decent coverage per template but leaves the site-level entity on one URL.

### B4. Canonicals on 46 of 155 pages (medium)
`alternates.canonical` appears in 46 files. With `force-dynamic` catalogue pages that accept query strings (`parts-attachments/search`, `chemicals/search`, `machines/compare`), missing canonicals invite duplicate-URL indexing.

### B5. Dead page files behind permanent redirects (medium)
`next.config.ts` permanently redirects `/parts` → `/parts-attachments`, `/machines/wash-plants` → `/wash-plant`, `/machines/trailers` → `/trailers`, `/machines/trailers/configure` → `/trailers/configure`, `/wash-plants` → `/wash-plant`. The page files for those routes still exist and are built. They are unreachable, so they are build cost and maintenance debt, not SEO value.

### B6. Copy gate: 869 em dashes and 126 stock-word hits (medium)
The skill forbids em dashes in site copy and lists banned stock words. Current counts across `src`: 869 em dashes in 220 files; `seamless` 44, `solutions` 36, `elevate` 17, `landscape` 11, `robust` 9, `actionable` 4, `unlock` 2, `data-driven` 2, `world-class` 1. The homepage `<title>` itself used an em dash.

### B7. Accessibility floor gaps (medium)
- No skip link anywhere in the codebase.
- No `id="main"`; 158 files render `<main>` but it is not addressable, and on the homepage `<main>` wraps `Navigation` and `Footer`, so the nav and footer sit inside the main landmark.
- `:focus-visible` appears in 8 places out of a 155-page site; there is no global focus ring.
- 25 `fill` images in `src/components` have no `sizes` attribute.

### B8. What is already right
Worth stating plainly, because it is the larger part of the picture:
- `sitemap.ts` is 783 lines and genuinely dynamic: machines, series, parts, brands, industries, applications, chemicals, lobby articles, dealers, case studies, trailer builds, wash-plant projects, with graceful fallback when Supabase is unavailable.
- `robots.ts` disallows the right private trees and names the sitemap.
- `metadataBase` is set, `lang="en-GB"` is correct, icons are complete.
- 13 permanent redirects preserve legacy URL equity.
- The hero LCP image uses `next/image` with `priority` and `sizes="100vw"`.
- `prefers-reduced-motion` is honoured in CSS and via `useReducedMotion` in framer-motion components.
- The "never bold" rule is enforced in `globals.css`, so the 4,421 Tailwind weight classes in the codebase are visually neutralised at 400. The classes are noise, not a visual defect.

---

## C. Divergence from the skill, left in place deliberately

| Skill requirement | Current state | Decision |
|---|---|---|
| Colour: midnight blue canvas, one electric accent | Light `#EBEBEB` canvas, Alkota orange `#FF6900` | Client design wins (explicit instruction, and the skill's own precedence rule) |
| Type: Work Sans 200/300 only | Work Sans 200/300/400 plus IBM Plex Mono | Client design wins; the 400 body ramp is the Alkota system |
| Motion: GSAP + ScrollTrigger + Lenis, never IntersectionObserver | framer-motion in 66 files, `gsap` installed but unused, `lenis` absent, IntersectionObserver in 3 files | Not swapped. A 66-file motion-library migration changes the feel of every page and is out of scope for "do not change design". Flagged for a decision. |
| Dark throughout, cinematic scroll film hero | Light editorial with a still hero | Client design wins |
| ffmpeg in the toolchain | Not installed on this machine | Flagged; only needed when video work starts |

---

## D. Applied in this pass

Fixed: A1, A2 (four routes), A3, A4 (delivery side), A5, A6 (delivery side), A8, B1, B2, B3, B6 (titles), B7, plus a doubled title suffix on three pages that the first pass had not spotted.

Left open with reasons: A4 (source compression), A7, A9, A10, B4, B5, B6 (body copy), A6 (real photography), and the motion-stack question.

Verified by a full `npm run build`: exit 0, 561 routes. The baseline build could not complete.

See `docs/audits/2026-12-09-changes.md` for the change log, the measured build numbers and the open list.
