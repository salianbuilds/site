# Sample websites — Chirag

Edition 02 homepage (shop-counter staging, 2026-12-28). Four demo websites for small businesses, built to show what a client actually gets. Plain HTML, CSS and JavaScript — no build step, no install. Open any file by double-clicking it.

## What's here

| Path | What it is |
|---|---|
| `files/index.html` | My services and prices page |
| `files/demos/index.html` | Hub page listing the four samples |
| `files/demos/salon/` | Sample 1 — Package 1, a starter business website (from ₹3,000) |
| `files/demos/coaching/` | Sample 2 — Package 2, a proper business website with a working enquiry form (from ₹6,000) |
| `files/demos/gym/` | Sample 3 — memberships with an online checkout demo screen (shown with Package 3, from ₹9,000; see note below) |
| `files/demos/inbox/` | Enquiry-inbox demo for the Package 3 database tier (fictional data, localStorage) |
| `files/sample-quote.html` | Sample one-page fixed quote (fictional business, printable) |
| `files/demos/atelier/` | Sample 4 — premium, animation-led brand site (shown with Package 4, selling and payments, from ₹25,000 estimate; see note below) |

Every sample is a three-page site plus a photo-credits page, sharing one stylesheet per folder: home, a detail page, and a page where the customer does something (visit, book, pay, enquire).

> Package/sample mapping note (decision pending, 2026-12-28): the homepage sells Package 3 (from ₹9,000) as a website with a database and Package 4 (from ₹25,000 estimate) as selling and payments, while the samples beside them demonstrate a gym checkout and a premium brand site respectively. Prices and promises are unchanged; aligning the samples with the packages (enquiry-inbox demo, sandbox checkout) is planned, and the final package definitions are Chirag's call.

All four businesses are invented. They are demos of the work, not client projects.

## Sample 4 — Sable & Stone

An architecture studio site, deliberately the most advanced of the four:

- `index.html` — WebGL shader behind the headline, a 3D deck of rooms that turns as you scroll, a 3D table of the studio's own objects you can spin with a drag, hover-lit cards, a marquee strip.
- `work.html` — a pinned horizontal project reel and a grid of cards that tilt toward the cursor.
- `studio.html` — a timeline whose line fills as you scroll, team cards, fees, and a short section explaining how the page is built.
- `app.js` — reveals via Motion, split-text headline via anime.js, pointer effects.
- `shader.js` — the GLSL fragment shader (no library).
- `scroll.js` — the 3D deck, horizontal rail, timeline beam and parallax.
- `objects.js` — the object table: three pieces modelled in three.js (fetched from a CDN, never bundled), turned by scroll and by the pointer. With no WebGL or no network the section keeps three line drawings instead.
- `style.css`, `components.css`, `layout.css` — linked in that order.

The animation libraries load from a CDN at runtime. If they fail, or the visitor prefers reduced motion, the pages fall back to static, readable content.

## Notes on what is real vs simulated

- The enquiry form in `files/demos/coaching/` stores submissions in the browser (localStorage) so the flow can be shown without a server.
- The checkout in `files/demos/gym/` is a demo screen. On a live site it is replaced by Razorpay (UPI, cards, netbanking).
- The enquiry inbox in `files/demos/inbox/` is simulated with fictional seeded data in localStorage; a real Package 3 build uses a database in the client's name.
- Photos are free-licence images (mostly Wikimedia Commons), copied into each sample's `assets/img/` folder. Each sample has a `credits.html` page listing the photographer, licence and source.

## Publishing it free with GitHub Pages

1. Push this repo to GitHub.
2. Repo → **Settings** → **Pages**.
3. Source: **Deploy from a branch**, Branch: `main`, folder `/ (root)`.
4. After a minute the samples appear at:
   `https://<your-username>.github.io/<repo-name>/files/demos/`

Send that link to businesses — it works on any phone.

## Editing

Colours live in the `:root` block at the top of each sample's stylesheet. Each sample folder is self-contained, so duplicate a folder to start a new sample.
