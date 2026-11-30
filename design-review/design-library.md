# Salian Builds — Edition 01 · Design Library

**"The Obsidian Manuscript"** — a bilingual (English / हिन्दी) dark editorial system for a
one-person web studio. Warm obsidian ground, a single gold accent, Devanagari display type,
and a manuscript/page-turn metaphor.

- **Source of truth:** [`files/edition.css`](../files/edition.css) (`:root`, lines 8–31) with
  page-level extensions in [`files/pages.css`](../files/pages.css).
- **Token snapshot:** [`design-review/tokens/edition.tokens.css`](tokens/edition.tokens.css) — standalone, documentation only.
- **Status:** derived from the live CSS. No original file was modified.
- **Coverage note:** every value below is read from the source. The only non-sourced entries are
  the two **`[PROPOSED]`** motion tokens, which the source *references but never defines* — flagged
  in place.

---

## 1. Identity

| Property | Value |
|---|---|
| Edition name | *Obsidian Manuscript* (Edition 01) |
| Ground | Warm near-black `#0C0A09` |
| Accent strategy | One accent family (gold), one counter-accent (terra), two atmosphere glows |
| Type voice | Cormorant Garamond display + Plus Jakarta Sans body + JetBrains Mono meta |
| Bilingual rule | `html[data-lang="hi"]` swaps display→Rozha One, body→Noto Sans Devanagari |
| Motion voice | Slow, hand-eased reveals; heavy `clamp()` fluidity; rests fully under `prefers-reduced-motion` |

---

## 2. Colour tokens

| Token | Value | Role |
|---|---|---|
| `--bg-obsidian` | `#0C0A09` | Page base |
| `--bg-indigo` | `#13101C` | Raised surface (drawer panel) |
| `--parchment` | `rgba(243,234,216,.04)` | Faint card wash |
| `--parchment-strong` | `rgba(243,234,216,.07)` | Hover / "lit" card wash |
| `--sand` | `#F3EAD8` | Primary text |
| `--muted` | `#A89B86` | Secondary text, captions |
| `--gold` | `#D4AF37` | **Primary accent** — rules, active state, accents |
| `--gold-soft` | `rgba(212,175,55,.24)` | Hairline borders (= `--line`) |
| `--gold-bright` | `rgba(212,175,55,.65)` | Emphasised borders (= `--line-bright`) |
| `--terra` | `#E2674A` | **Counter-accent** — brand mark, separators, active dot |
| `--glow-lotus` | `rgba(219,112,147,.16)` | Pink ambient pool |
| `--glow-peacock` | `rgba(20,145,155,.14)` | Teal ambient pool |
| `--line` | `1px solid rgba(212,175,55,.24)` | Default border shorthand |
| `--line-bright` | `1px solid rgba(212,175,55,.65)` | Emphasis border shorthand |

**Usage note:** `--line` / `--line-bright` are *full shorthands*, not colours —
write `border:var(--line)`, never `border:1px solid var(--line)`.

**Contrast:** body text `--sand #F3EAD8` on `--bg-obsidian #0C0A09` is ≈16:1 (AAA).
`--muted #A89B86` on obsidian is ≈8:1 (AAA for normal text). `--gold` as text on obsidian is
≈7.4:1 — acceptable for large/label sizes, verify for 11px mono minimums.

---

## 3. Typography

### 3.1 Families

| Token | Stack | Used for |
|---|---|---|
| `--display` | Cormorant Garamond → Georgia → serif | Headings, `.display`, `.contact__title`, prices |
| `--deva` | Rozha One → Tiro Devanagari → serif | Hindi display (when `data-lang="hi"`) |
| `--deva-body` | Noto Sans Devanagari → Plus Jakarta Sans | Hindi body copy |
| `--body` | Plus Jakarta Sans → Noto Sans Devanagari → system-ui | Default body |
| `--mono` | JetBrains Mono → ui-monospace | `.meta`, labels, nav, numeric chips |

### 3.2 Scale (observed)

| Class / role | Size | Line-height | Tracking | Family |
|---|---|---|---|---|
| `.meta` | `11px` | `1.5` | `.14em` · uppercase | `--mono` |
| `.display` | `clamp(2.6rem, 6vw, 5.4rem)` | `.98` | `-.03em` | `--display` |
| `.display--sm` | `clamp(2.2rem, 4.6vw, 4.1rem)` | inherit | `-.03em` | `--display` |
| `.contact__title` | `clamp(2.6rem, 7.2vw, 6.2rem)` | `.96` | `-.035em` | `--display` |
| `.drawer__title` | `clamp(2rem, 4vw, 2.9rem)` | `1.02` | `-.03em` | `--display` |
| `.pkg h3` | `clamp(1.35rem, 2vw, 1.75rem)` | `1.12` | `-.015em` | `--display` |
| body | `16px` | `1.7` | — | `--body`, weight `300` |
| `.lede` | `15.5px` | `1.8` (max `54ch`) | — | `--body` |
| `.hero__lede` | `14.5px` | `1.75` | — | `--body` |
| `.pkg p` | `13.5px` | `1.7` | — | `--body` |

### 3.3 Bilingual rules
- `html[data-lang="hi"] .display` → `--deva`, `line-height:1.32`, `letter-spacing:0`, `text-wrap:pretty`.
- Devanagari text: `[lang="hi"]{font-family:var(--deva-body);letter-spacing:0;text-transform:none}`.
- Hindi variants exist per component (`.pkg h3`, `.pkg p`, `.link-arrow`, `.rail__*`, drawer body).
- **Invariant:** adding a new component means shipping both the EN and the `html[data-lang="hi"]` rule.

### 3.4 Text behaviour
- Headings use `text-wrap:balance`; long prose uses `text-wrap:pretty`.
- Ligature/rendering: `-webkit-font-smoothing:antialiased; text-rendering:optimizeLegibility`.
- **Gap:** prices (`.pkg__price b`, `.drawer__price`) are not `tabular-nums` — add it for column alignment.

---

## 4. Layout & spacing

| Token | Value | Notes |
|---|---|---|
| `--wrap` | `1320px` | Content max width |
| `--gutter` | `clamp(20px, 4vw, 52px)` | Horizontal padding (`.wrap`) |
| `--topbar` | `78px` | Fixed header; overridden to `70px` at ≤1023px |

**Breakpoints in use**
| Query | Effect |
|---|---|
| `min-width:1024px` | Rail appears (`.rail{display:block}`) |
| `1024–1399px` | Rail collapses to icons-only; chapter content +60px |
| `min-width:1400px` | Rail shows word labels |
| `max-width:1023px` | `--topbar:70px`, topnav hidden, mobile bar appears |
| `max-width:767px` | Compact hero/footer layout |

**Spacing rhythm:** gaps and padding use `clamp()` heavily (e.g. `gap:clamp(14px,2.2vw,30px)`,
`padding:clamp(26px,4vw,46px)`). There is **no numeric spacing scale** (no `--space-1..n`) —
spacing is expressed per-component. A future token set would codify `4 / 8 / 12 / 16 / 24 / 32 / 52`.

**Radii:** `12px` (notes) · `14px` (hero card) · `18px` (rail halo) · `50%` (dots/pools/cursor).

---

## 5. Motion

| Token | Value | Status |
|---|---|---|
| `--ease` | `cubic-bezier(.22,.61,.36,1)` | **[PROPOSED]** — referenced 33× in `edition.css`, 1× in `pages.css`, never defined |
| `--ease-soft` | `cubic-bezier(.33,0,.2,1)` | **[PROPOSED]** — used by infinite ambient loops (`scrollcue`, `nudge`) |

**Observed durations:** `.25s–.35s` micro (icons, dots) · `.45s–.55s` primary (buttons, drawer, veil) · `1.1s–1.2s` reveals/zooms.

**Known defect (see audit P0-1):** because the two tokens are undefined, every
`transition/animation … var(--ease)` is invalid-at-computed-value-time and collapses to `0s`.
The system is *specified* for gentle easing but *renders* with none until the tokens are declared.

**Reduced motion:** `@media (prefers-reduced-motion: reduce)` sets `animation-duration`,
`transition-duration` (and `scroll-behavior`) to `.01ms !important` site-wide.

---

## 6. Z-index ladder

| Layer | z | Element |
|---|---|---|
| Ambient pools | `0` | `.ambient` |
| Rail | `110` | `.rail` |
| Mobile progress bar | `115` | `.mob-bar` |
| Topbar | `120` | `.topbar` |
| Grain overlay | `250` | `.grain` |
| Mobile menu | `300` | `.mobilemenu` |
| Drawer | `320` | `.drawer` |
| Veil | `500` | `.veil` |
| Preloader | `600` | `.preloader` |
| Skip link | `999` | `.skip` |
| Custom cursor | `2147483647` | `.cursor` |

**Invariant:** the ladder is monotonic — insert new layers *between* rungs, never on top of the cursor.

---

## 7. Component specifications

### 7.1 `.btn` — primary action
- Layout: `inline-flex`, `gap:16px`, `padding:15px 24px`, `overflow:hidden`, `isolation:isolate`.
- Skin: transparent bg + `var(--line)`; text `--sand`, `--mono 11px / .14em / uppercase`.
- Hover/focus: text → `#0C0A09`, border → `--gold`; a `::before` gold block slides up from `translateY(102%)` → `0` over `.55s`.
- Active: `transform:scale(.985)`.
- Variants: `.btn--fill` (gold bg, terra wipe), `.btn--ghost` (blurred translucent), `.btn--sm` (`padding:11px 15px`).

### 7.2 `.link-arrow` — inline text action
- `inline-flex`, `gap:8px`, `min-height:44px` (tap-compliant), `--mono 11px / .13em / uppercase`.
- Underline is a `background-image` gold gradient animated `0 → 100%` width; label + `→` translate `3px` on hover.
- Always a real `<button>`; used both standalone and inside `.pkg`/`.build` cards.

### 7.3 `.rail__item` — chapter navigation
- Fixed rail, `left:20px`, `top:50%`, `z-index:110`; hidden `<1024px`.
- Item: `flex`, `align-items:baseline`, `gap:10px`, `min-height:44px`.
- Active state: text → `--gold`; number → `--terra`; a 5px terra dot precedes the label (`::before`).
- 1024–1399px: `.rail__words{display:none}` → icons/numbers only, `min-width:44px`.

### 7.4 `.pkg` — archive/package card
- `border:var(--line)`; hover/focus-visible → `--gold-bright` border + `translateY(-3px)` + `--parchment-strong`.
- `::after` gold outline glow fades in (`opacity`); `.is-lit` pins the lit state.
- Media: `aspect-ratio:16/10`, `object-position:top center`, image `scale:1 → 1.035` on hover over `1.1s`.
- Body: `.pkg__no` gold kicker · `h3` display · `p` muted 13.5px · `.pkg__price` (gold display figure + mono caption).
- Interactive container carries `tabindex="0"` + `data-drawer`; a nested `<button class="link-arrow">` is the accessible trigger.

### 7.5 `.build` — proof/creations card
- Structural sibling of `.pkg` (`.build--a/b/c`); identical hover language, different grid placement.
- Large ghost index numeral (`clamp(5rem,10vw,9rem)`, gold @ `.5` opacity) behind content.

### 7.6 `.step` / `.costs` — process & pricing (in `pages.css`)
- Page-scoped (how-it-works). Shares the `--line` hairline and gold accent vocabulary.
- **Gap:** no `tabular-nums` on the ₹ figures; anchors on these sections need `scroll-margin-top`.

### 7.7 `.drawer` — detail panel
- `z-index:320`; scrim `rgba(5,4,3,.66)` + `blur(8px)`; panel slides from right `translateX(100%) → 0` over `.55s`.
- Panel: `width:min(580px,100%)`, `--bg-indigo` @ `.97`, `border-left:1px solid rgba(212,175,55,.4)`.
- List bullets are a gold `◆` (`::before`).
- **A11y:** `role="dialog" aria-modal="true" aria-labelledby="drawer-title"`; the title id is injected at open time by `edition.js:655`.

### 7.8 `.meta` / `.display` — typographic primitives
- `.meta` — mono micro-label (see 3.2). `.display` — the headline primitive; `<em>` inside is recoloured `--gold` and switched to `--body`.

---

## 8. Accessibility contract (as encoded)

- **Focus:** `:focus-visible{outline:2px solid var(--gold); outline-offset:4px}` — one global ring, gold.
- **Skip link:** `.skip` appears on focus (`translateY(-160%) → 0`), monospace gold chip.
- **Tap targets:** 44px minimum — honoured by `.rail__item`, `.lang__btn`, `.menu-btn`, `.link-arrow`.
  **Exceptions:** `.drawer__close{40px}` and the mobile-menu close button.
- **Reduced motion:** global CSS rest block; JS reduce handling is partial (see audit §"What can be done next").
- **Selection:** `::selection{background:var(--gold);color:var(--bg-obsidian)}`.
- **Screen-reader utility:** `.sr-only` present.

---

## 9. Gap analysis (undefined / implicit tokens)

| Item | Referenced | Defined | Action |
|---|---|---|---|
| `--ease` | yes (34×) | **no** | Declare `cubic-bezier(.22,.61,.36,1)` |
| `--ease-soft` | yes (2×) | **no** | Declare `cubic-bezier(.33,0,.2,1)` |
| `--text-sandstone` | yes (1×, `how-it-works.html:252`) | **no** | Replace with `var(--sand)` |
| Spacing scale (`--space-*`) | — | n/a | Optional: codify a numeric rhythm |
| Type scale (`--text-*`, `--step-*`) | — | n/a | Optional: promote the observed scale to tokens |

Recommended future token names (not invented into the live CSS — recorded here only):
`--text-xs … --text-5xl`, `--space-1 … --space-8`, `--radius-sm/md/lg`, `--dur-quick/base/slow`.

---

## 10. How to use this library

1. Treat `files/edition.css` as canonical; this document mirrors it.
2. When a component is added, document it in §7 **and** add its `html[data-lang="hi"]` rule.
3. Adopt the two `[PROPOSED]` easings by editing `:root` once (audit item P0-1) — that single edit
   restores all 34 eased transitions.
4. Keep the z-index ladder monotonic and the 44px tap contract intact.
