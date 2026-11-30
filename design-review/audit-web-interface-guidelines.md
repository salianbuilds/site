# Web Interface Guidelines — Audit & Fix List

**Scope:** the four published pages + their shared stylesheets
- `files/index.html`
- `files/how-it-works.html`
- `files/terms.html`
- `files/demos/index.html`
- shared: `files/edition.css`, `files/pages.css`

**Method:** static review against the Vercel *Web Interface Guidelines*. Every item below was re-verified against the current file contents before writing. Severity: **HIGH** (broken behaviour) · **MED** (real defect, degraded UX) · **LOW** (polish / semantics) · **INFO** (note only).

**Status of the originals:** ✅ **FIXES APPLIED** on request. The items below were applied to the source files; see the *Applied* log for the exact changes. `design-review/` remains the new documentation set.

---

## Applied log (this pass)

| # | Fix | File(s) touched |
|---|---|---|
| P0-1 | Declared `--ease` / `--ease-soft` in `:root` | `files/edition.css` |
| P0-2 | Fixed `defer"` → `defer` on ScrollTrigger | `files/demos/index.html` |
| P0-3 | Re-synced cache-bust versions (`edition.css?v=12`, `pages.css?v=9`, `edition.js?v=13`) | all four pages |
| P0-4 | `--text-sandstone` → `var(--sand)` | `files/how-it-works.html` |
| P1-5 | Added `[id]{scroll-margin-top:calc(var(--topbar) + 12px)}` | `files/edition.css` |
| P1-6 | `loading="eager"` → `loading="lazy"` on 10 + 4 below-fold images | `files/index.html`, `files/demos/index.html` |
| P1-7 | Added 2 font preloads (Cormorant Garamond + Plus Jakarta Sans, latin variable woff2) | all four pages |
| P2-8 | Skip link `#prologue` → `#main` | `files/index.html` |
| P2-9 | Dropped `tabindex="0"`/`aria-label` from 7 card containers (inner button is the trigger) | `files/index.html` |
| P2-10 | `font-variant-numeric:tabular-nums` on price figures | `files/edition.css` |
| P2-11 | `#overview` `<div>` → `<section>` | `files/how-it-works.html` |
| P2-12 | Close buttons bumped to 44×44 (`.drawer__close`, `.mobilemenu__close`) | `files/edition.css` |

**Verified after applying:** no console errors on any of the four pages under headless Chrome; deferred CDN scripts load; `edition.js` executes (20 Lucide icons replaced); CSS braces balanced; `<section>` tags balanced.

---

## Findings (grouped by file)

### files/edition.css
```
L8-31    :root — `--ease` and `--ease-soft` are referenced but NEVER defined            HIGH
L64,111,116,121,135,138,140,147,183,197,215,246,300,308,410,475,508,522,533,595,611,
686,728,733,741,769,799  transition/animation use var(--ease)[-soft] (33 occurrences)   HIGH
L34-35   html{scrollbar-width:none} + ::-webkit-scrollbar{display:none} globally        LOW
L43      body{overflow-x:hidden} masks layout overflow / can break position:sticky      INFO
L553,785 price text (.pkg__price b / .drawer__price) — no font-variant-numeric:tabular-nums LOW
(–)      no [id]{scroll-margin-top} rule; anchors land under the fixed --topbar:78px    MED
```

### files/pages.css
```
L95      transition:transform .35s var(--ease) — same undefined token                    HIGH
(–)      no scroll-margin-top for subpage anchor targets (#steps/#costs/#money/#quote)   MED
```

### files/index.html
```
L74      skip link target #prologue (a <section>) — should point at <main id="main">     LOW
L443,479,515,552,622,649,676  below-the-fold <img loading="eager"> — should be lazy      MED
L28      preloads hero image but no <link rel="preload" as="font"> for the 6 families    MED
L441,477,513,550,620,647,674  clickable <article tabindex="0" data-drawer> w/o role      LOW
L852     aria-labelledby="drawer-title" — id IS injected by edition.js:655 → OK, no fix   INFO
```

### files/how-it-works.html
```
L252     inline style color:var(--text-sandstone) — undefined token → declaration dropped MED
L191,222,256,315  #steps/#costs/#money/#quote lack scroll-margin-top → hidden under topbar MED
L178,315 #overview is a <div>, #quote is a <section> — inconsistent landmark semantics    LOW
```

### files/terms.html
```
L34,191  skip → #top, <main id="top"> — correct, no action                               INFO
L191+    #scope/#privacy/#seller sections lack scroll-margin-top                          MED
```

### files/demos/index.html
```
L293     <script … ScrollTrigger.min.js" defer""> — stray quote ⇒ NOT deferred (blocking) HIGH
L23      ../edition.css?v=9  (elsewhere v=11) — stale cache-bust                          HIGH
L24      ../pages.css?v=8    (elsewhere v=9)  — stale cache-bust                          HIGH
L298     ../edition.js?v=10  (elsewhere v=13) — stale cache-bust                          HIGH
L163,186,209,232  below-fold preview <img loading="eager"> — should be lazy               MED
L28,137  skip → #top, <main id="top"> — correct, no action                                INFO
```

---

## Concrete fix list (priority order)

### P0 — HIGH, fix first

**1. Define the two motion tokens (kills every transition on the site).**
`var(--ease)` / `var(--ease-soft)` are never declared, so each `transition: … var(--ease)` computes to *invalid-at-computed-value-time* → the whole declaration is dropped and the property falls back to its initial value (duration `0s`). Net effect: **no hover, focus, reveal, drawer or cursor easing anywhere.** One edit fixes all 34 occurrences.
```css
/* files/edition.css — add inside :root */
--ease: cubic-bezier(.22,.61,.36,1);
--ease-soft: cubic-bezier(.33,0,.2,1);
```

**2. Fix the malformed script tag in demos/index.html.**
`files/demos/index.html:293` — remove the stray `"` after `defer` so ScrollTrigger is actually deferred:
```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js" defer></script>
```

**3. Re-sync the cache-bust versions in demos/index.html** to the values used everywhere else.
```html
L23  href="../edition.css?v=11"
L24  href="../pages.css?v=9"
L298 src="../edition.js?v=13"
```
*(Otherwise returning visitors keep a stale `edition.css` that never receives fix #1.)*

**4. Replace the undefined `--text-sandstone` in how-it-works.html.**
`files/how-it-works.html:252` — the token does not exist, so `color` is dropped and the strong text inherits. Use a real token:
```html
<strong style="color:var(--sand);font-weight:500">₹2,000 – ₹4,500 a year</strong>
```

### P1 — MED

**5. Add anchor clearance for the fixed topbar** (one rule covers every page and sub-demo that links to the shared CSS):
```css
/* files/edition.css — append once */
[id]{scroll-margin-top:calc(var(--topbar) + 12px)}
```
Targets that currently land under the 78px bar: `#steps #costs #money #quote` (how-it-works), `#scope #privacy #seller` (terms), chapter ids on index.

**6. Flip below-the-fold images to `loading="lazy"`.**
- `files/index.html`: lines **443, 479, 515, 552, 622, 649, 676**
- `files/demos/index.html`: lines **163, 186, 209, 232**
Keep `loading="eager"` only on any image that is inside the first viewport.

**7. Preload the two display fonts** (hero headline + identity depend on them):
```html
<link rel="preload" as="font" type="font/woff2" crossorigin
      href="https://fonts.gstatic.com/s/cormorantgaramond/…woff2">
```
Apply at minimum to Cormorant Garamond (display) and Plus Jakarta Sans (body); Rozha One / Tiro Devanagari if the Hindi edition is a launch priority.

### P2 — LOW

**8. Point the index skip link at `<main>`.**
`files/index.html:74` → `href="#main"` (target `<main id="main">` exists at L230). Functionally it already works via `#prologue`, but `#main` is the idiomatic, robust target.

**9. Give the clickable cards a role or rely on their inner button.**
`files/index.html` `.pkg` / `.build` `<article tabindex="0" data-drawer>` (L441, 477, 513, 550, 620, 647, 674) are focusable non-buttons. Each already contains a real `<button class="link-arrow" data-drawer>` (L453, 489, 525, 562…) that opens the same drawer — so there **is** a keyboard path. Either drop `tabindex="0"`/`aria-label` from the container (recommended, avoids double-tab-stop), or add `role="button"` + an Enter/Space handler.

**10. Tabular figures for price columns.**
```css
/* files/edition.css */
.pkg__price b,.drawer__price{font-variant-numeric:tabular-nums}
```
Also worth adding to the how-it-works cost table (`.costs`) so the ₹ figures align.

**11. Consistency: `#overview` should be a `<section>`.**
`files/how-it-works.html:178` uses `<div class="wrap hero--doc" id="overview">` while its siblings are `<section>`. Make it `<section>` (or apply `role="region"`).

---

## Verified OK (no action — recorded so it isn't re-flagged)

- `files/index.html:852` / `how-it-works.html:351` / `terms.html:306` — `aria-labelledby="drawer-title"` is valid: `edition.js:655` injects `h.id = 'drawer-title'` onto the cloned template title when the drawer opens.
- Skip links on `terms.html`, `how-it-works.html`, `demos/index.html` all point at a real `<main>` id.
- Rail / topbar / drawer / mobile-menu z-index ladder is monotonic and non-conflicting (rail 110 < topbar 120 < menu 300 < drawer 320 < veil 500 < preloader 600).
- Motion rest block `@media (prefers-reduced-motion: reduce)` exists and neutralises CSS animations/transitions.
- Custom cursor and hidden native scrollbar are correctly gated behind `@media (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)` + `html.has-cursor`.
- Tap targets: `.rail__item{min-height:44px}`, `.lang__btn{min-width:44px;min-height:44px}`, `.menu-btn{44px}`, `.link-arrow{min-height:44px}` are compliant. **Below target:** `.drawer__close{40px}` (L774) and the mobile-menu close button.

**12. (LOW, optional) Bump the two sub-44px close buttons to 44×44** for touch parity:
`files/edition.css:774` `.drawer__close{width:44px;height:44px}` and the `.mobilemenu__close` in the same stylesheet.

---

## What can be done next (opportunities, not defects)

- **Runtime reduce-awareness.** `edition.js` gates GSAP with `mm.add('(min-width:768px) and (prefers-reduced-motion: no-preference)')` at L407/L481, but the hero-depth canvas, petals (`--drift`, L1021), dust and SplitType text-splitting run outside that guard. Add an explicit early-return on `matchMedia('(prefers-reduced-motion: reduce)').matches` (already read at L55) for those paths.
- **Image budget.** `img/edition-hero.jpg` is the LCP; the `-720/-1100` variants exist — wire a `srcset`/`sizes` pair to ship the small one to phones.
- **Third-party dependency surface.** Four JS libs + fonts are pulled from jsDelivr/Google. Consider self-hosting the fonts (also removes the GDPR/CookieBanner question) and pinning/subresource-integrity on the CDN scripts.
- **Typography polish.** Sweep `'` → `’` and `...` → `…` in body copy; the site already uses `text-wrap:balance/pretty` well.
- **Sub-demo pages** (outside the four): `demos/gym/inside.html` and `demos/salon/visit.html` appear to have `<img>` without `alt` and use external Unsplash URLs — worth a separate pass if those ship.
