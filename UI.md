# UI.md: 2026 upgrade shortlist (apps/site)

Scope: only additions that do not duplicate what exists (typing hero, scroll-progress bar, marquees, skills master-detail, climber timelines, 3D stacked project cards, polaroid certs, contact form). Research date: 2026-12-20.

## Performance guardrails (apply to every item)
- Target: no new runtime dependency; each item under ~2 KB gzipped JS, or none.
- Wrap every effect in `@media (prefers-reduced-motion: no-preference)`. Hover effects only under `@media (hover: hover) and (pointer: fine)`.
- Animate only `transform`, `opacity`, and `filter` on small elements. No layout-triggering properties.
- Anything new that is not above the fold must not add to the first-load bundle (lazy or CSS-only).

## Ranked upgrades

| # | Name | What it adds | Fits in `apps/site/src` | Tech | Cost |
|---|------|--------------|-------------------------|------|------|
| 1 | CSS scroll-driven reveals | Section headings, cards, and polaroids fade/slide in tied to scroll position, off the main thread. Can replace any IntersectionObserver reveal code. | `styles.css`, applied via a shared `.reveal` class across all sections | Pure CSS (`animation-timeline: view()`), with `@supports` fallback to visible | Low |
| 2 | Cursor spotlight / border glow | Soft blue glow that follows the pointer over skill items, cert cards, and form fields. JS only writes `--x/--y`. | `Skills.tsx`, `Certs.tsx`, `Contact.tsx`; small helper in `lib/hooks.ts`. Skip on project cards (`Tilt.tsx` already covers them). | CSS + ~10 lines JS (`pointermove`, rAF-throttled) | Low |
| 3 | View Transitions for state swaps | Smooth morph when switching a skill group, opening a project, or changing a filter, instead of a hard swap. | `Skills.tsx` detail panel, `Projects.tsx` | Native `document.startViewTransition`, guarded by feature check. Do not use React's `<ViewTransition>`: still Canary-only. | Low |
| 4 | Contact form micro-feedback | Floating labels, inline validation states, send button that morphs to a checkmark on success, shake on error. | `Contact.tsx`, `styles.css` | Pure CSS plus the existing form state | Low |
| 5 | Command palette (Ctrl/Cmd+K) | Jump to any section or project, open GitHub/LinkedIn/email. Fits a dev audience and adds keyboard accessibility. | New `components/CommandPalette.tsx`, mounted in `App.tsx`, lazy-loaded | Small custom component, no lib (`<dialog>` + filter list) | Low |
| 6 | Sticky nav with active-section pill | Pill that slides to the current section; complements the progress bar. Skip if a nav already exists. | `App.tsx` + `styles.css` | IntersectionObserver (~15 lines) + CSS transition | Low |
| 7 | Bento "at a glance" strip | 4-6 tiles under the hero: current focus, location/local time, one stat, latest project, GitHub link. Gives a scannable summary before the long scroll. | New `components/Glance.tsx` between hero and Skills; content from `profile` table (needs a few new columns in `schema.sql`, `packages/shared`, `resources.ts`) | Pure CSS grid; collapses to one column on mobile | Low-Med |
| 8 | Button press + magnetic CTA | Tactile `:active` squash and underline wipe on all links; subtle magnetic pull on 1-2 primary CTAs (desktop only). | `styles.css`; optional `Magnetic` wrapper in `lib/hooks.ts` | CSS for press/wipe; ~15 lines JS for magnetic | Low |

Suggested order: 1 -> 4 -> 2 -> 3 -> 5 -> 7 -> 6 -> 8. Items 1 and 4 are CSS-only and the safest first moves.

## Layout / typography / polish refinements
1. **Fluid type + balanced headings:** use `clamp()` for the Playfair display sizes and `text-wrap: balance` on headings and `pretty` on paragraphs. This removes breakpoint jumps and orphan words at zero cost. Bold, oversized display type is a 2026 trend, and Playfair is a good fit.
2. **Font loading for Slow-4G:** self-host WOFF2 subsets (Latin only) for Playfair, Manrope, and JetBrains Mono, use `font-display: swap`, and preload only the hero heading and body weights. Use a size-adjusted fallback to avoid layout shift. Consider a variable Manrope file to replace several static weights.
3. **Motion tokens + hairline surfaces:** define `--ease-out`, `--dur-fast/med/slow` once in `styles.css` and reuse them everywhere, so new effects feel consistent. Use 1px low-opacity borders and use the blue accent sparingly (glow only on hover/focus), so the black theme keeps its contrast.

## Skip / avoid
- Full-page WebGL / Three.js scenes or an interactive 3D hero: heavy JS and GPU cost on mobile; the stacked 3D cards already cover the 3D hook.
- Smooth-scroll hijacking (Lenis, scroll-jacking) and parallax on mobile: fights native scrolling and hurts accessibility.
- Replacing the native cursor with a custom one, or particle/aurora canvas backgrounds: constant main-thread work for little value.
- Framer Motion / GSAP just for fades and reveals: tens of KB for what CSS now does natively.
- Large Lottie files or autoplay video backgrounds: heavy on Slow-4G.
- AI chatbot widget: adds a third-party script and a privacy surface; low value on a portfolio.

## Browser-support notes
- Scroll-driven animations are Baseline across major browsers as of Firefox 159 (Oct 2026), so the `@supports` fallback is only a safety net.
- Same-document View Transitions are in current Chrome, Edge, Firefox, and Safari; one source puts global coverage near 88% (Apr 2026). Unsupported browsers just skip the animation.

## Sources
- Scroll-driven animations Baseline (Firefox 159): https://infoq.com/news/2026/12/firefox-159-scroll-animations
- Scroll-driven animations guide and performance: https://developer.chrome.com/docs/css-ui/scroll-driven-animations and https://developer.chrome.com/en/blog/scroll-animation-performance-case-study/
- WebKit CSS-only guide: https://webkit.org/blog/17101/a-guide-to-scroll-driven-animations-with-just-css/
- View Transitions API (Chrome docs): https://developer.chrome.com/docs/web-platform/view-transitions
- View Transitions support and size comparison: https://dev.to/vivian-voss/the-page-transition-you-never-had-to-build-561a
- React `<ViewTransition>` still Canary: https://react.dev/reference/react/ViewTransition
- CSS spotlight effect (JS only passes pointer position): https://frontendmasters.com/blog/css-spotlight-effect/
- Responsive bento grid in pure CSS: https://dev.to/velox-web/how-to-build-a-responsive-bento-grid-with-tailwind-css-no-masonryjs-3f2c
- 2026 trend roundups (micro-interactions, bold type, accessibility, 3D only where justified): https://lovable.dev/guides/website-design-trends-2026 and https://www.ionos.com/digitalguide/websites/web-design/webdesign-trends/