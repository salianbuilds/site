#!/usr/bin/env python3
"""
Build files/og-card.jpg (1200x630, under 250 KB) and point the site's social
preview tags at it.

Idempotent   - safe to run any number of times; re-running rewrites the same
               canonical blocks, so it never asserts against a stale state.
Self-healing - starts its own static server on a free loopback port (no 8123
               needed), falls back to system serif when files/fonts/f5.css is
               missing, and draws labelled placeholder tiles when a demo
               preview PNG is missing.
Self-reporting - one line per step, a summary, and a non-zero exit code if any
               step failed.

    python3 build-og-card.py
"""

from __future__ import annotations

import functools
import http.server
import io
import pathlib
import re
import sys
import threading

ROOT = pathlib.Path(__file__).resolve().parent
FILES = ROOT / "files"
SITE = "https://salianbuilds.github.io/site/files"
OG_URL = f"{SITE}/og-card.jpg?v=18"
OG_FILE = FILES / "og-card.jpg"
TMP_CARD = FILES / "_ogcard.build.html"
MAX_BYTES = 250 * 1024
W, H = 1200, 630

ALT = ("Salian Builds · fixed-price websites for small businesses in Mumbai "
       "and Navi Mumbai, from ₹3,000, live in two weeks.")

DEMOS = [("salon", "Salon"), ("coaching", "Coaching"),
         ("gym", "Gym"), ("atelier", "Architecture")]

PAGES = ["index.html", "how-it-works.html", "demos/index.html",
         "privacy.html", "terms.html"]

# Redirect stubs at the repo root. These are the URLs people actually paste
# (salianbuilds.github.io/site/), and scrapers read their head instead of
# following the meta refresh, so they carry the preview tags too.
STUBS = ["index.html", "site/index.html", "how-it-works.html",
         "terms.html", "demos/index.html", "404.html"]

OG_BLOCK = [
    ("og:image", OG_URL),
    ("og:image:secure_url", OG_URL),
    ("og:image:type", "image/jpeg"),
    ("og:image:width", str(W)),
    ("og:image:height", str(H)),
    ("og:image:alt", ALT),
]

TW_BLOCK = [
    ("twitter:image", OG_URL),
    ("twitter:image:alt", ALT),
]

FAILS: list[str] = []


def ok(msg: str) -> None:
    print(f"  ok    {msg}")


def warn(msg: str) -> None:
    print(f"  warn  {msg}")


def fail(msg: str) -> None:
    FAILS.append(msg)
    print(f"  FAIL  {msg}")


def head(msg: str) -> None:
    print(f"\n== {msg}")


# ────────────────────────────────────────────────────────── the card itself

CARD_CSS = """
:root{
  --obsidian:#0C0A09; --ink:#13101C; --sand:#F3EAD8; --muted:#A89B86;
  --gold:#D4AF37;
  --display:"Cormorant Garamond",Georgia,"Times New Roman",serif;
  --body:"Plus Jakarta Sans","Noto Sans Devanagari",system-ui,sans-serif;
  --mono:"JetBrains Mono",ui-monospace,"SFMono-Regular",monospace;
}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html,body{width:1200px;height:630px;background:var(--obsidian)}
body{overflow:hidden;font-family:var(--body);color:var(--sand);
  -webkit-font-smoothing:antialiased;text-rendering:geometricPrecision}
.card{position:relative;width:1200px;height:630px;overflow:hidden;background:var(--obsidian)}
.card__glow{position:absolute;inset:0;
  background:
    radial-gradient(760px 540px at 18% 2%, rgba(212,175,55,.145), transparent 62%),
    radial-gradient(560px 440px at 96% 100%, rgba(226,103,74,.10), transparent 62%),
    radial-gradient(680px 520px at 86% 4%, rgba(20,145,155,.055), transparent 66%);}
.card__frame{position:absolute;inset:22px;border:1px solid rgba(212,175,55,.35)}

.copy{position:absolute;left:74px;top:0;width:540px;height:630px;
  display:flex;flex-direction:column;justify-content:center;padding-bottom:8px}
.eyebrow{display:flex;align-items:center;gap:13px;font-family:var(--mono);
  font-weight:500;font-size:11.5px;letter-spacing:.235em;text-transform:uppercase;
  color:var(--gold);white-space:nowrap}
.eyebrow i{display:block;width:30px;height:1px;background:var(--gold);opacity:.75}
.head{margin-top:28px;font-family:var(--display);font-weight:500;
  font-size:60px;line-height:1.03;letter-spacing:-.012em;color:var(--sand);
  text-wrap:balance}
.head em{font-style:italic;font-weight:500;color:var(--gold)}
.facts{margin-top:30px;display:flex;flex-wrap:wrap;align-items:baseline;
  gap:0 11px;font-size:17px;font-weight:400;color:#E9DFCC}
.facts b{font-weight:600;color:var(--sand)}
.facts i{font-style:normal;color:var(--gold);opacity:.7;font-size:14px}
.dom{margin-top:40px;display:flex;align-items:center;gap:14px;font-family:var(--mono);
  font-size:10.5px;letter-spacing:.24em;text-transform:uppercase;
  color:rgba(168,155,134,.82)}
.dom::before{content:"";display:block;width:44px;height:1px;background:rgba(212,175,55,.45)}

.divider{position:absolute;left:646px;top:112px;width:1px;height:406px;
  background:linear-gradient(180deg,transparent,rgba(212,175,55,.4) 18%,
    rgba(212,175,55,.4) 82%,transparent)}

.work{position:absolute;left:672px;top:0;width:496px;height:630px;
  display:flex;flex-direction:column;align-items:center;justify-content:center}
.stage{transform:rotate(-4deg);display:grid;grid-template-columns:repeat(2,226px);gap:11px}
.tile{width:226px;height:119px;background:var(--ink);overflow:hidden;
  border:1px solid rgba(212,175,55,.4);
  box-shadow:0 18px 40px rgba(0,0,0,.6)}
.tile img{display:block;width:100%;height:auto;filter:brightness(1.06) contrast(1.02)}
.tile--fallback{display:flex;align-items:center;justify-content:center;
  background:#16121f}
.tile--fallback span{font-family:var(--mono);font-size:9px;letter-spacing:.22em;
  text-transform:uppercase;color:rgba(212,175,55,.65)}
.tile:nth-child(1){transform:translateY(-7px)}
.tile:nth-child(4){transform:translateY(7px)}
.cap{margin-top:26px;font-family:var(--mono);font-size:9.5px;letter-spacing:.3em;
  text-transform:uppercase;color:rgba(168,155,134,.66);text-align:center}
"""

CARD_HTML = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
__FONT_CSS__
<style>__CARD_CSS__</style>
</head>
<body>
<div class="card">
  <div class="card__glow"></div>
  <div class="card__frame"></div>
  <div class="copy">
    <p class="eyebrow"><i></i>SALIAN BUILDS · NAVI MUMBAI &amp; MUMBAI</p>
    <h1 class="head"><em>Fixed-price</em> websites for small businesses.</h1>
    <p class="facts"><span><b>₹3,000–₹25,000</b></span><i>·</i><span>Live in 2 weeks</span><i>·</i><span>100% in your name</span></p>
    <p class="dom">salianbuilds.github.io</p>
  </div>
  <div class="divider"></div>
  <div class="work">
    <div class="stage">
      __TILES__
    </div>
    <p class="cap">Salon · Coaching · Gym · Architecture</p>
  </div>
</div>
</body>
</html>
"""


def font_css() -> str:
    if (FILES / "fonts" / "f5.css").is_file():
        return '<link rel="stylesheet" href="fonts/f5.css">'
    warn("files/fonts/f5.css missing — falling back to Georgia/system serif")
    return '<link rel="stylesheet" href="data:text/css,">'


def tiles_html() -> str:
    rows = []
    for slug, label in DEMOS:
        png = FILES / "demos" / "previews" / f"{slug}.png"
        if png.is_file():
            rows.append(f'      <div class="tile"><img src="demos/previews/{slug}.png" alt=""></div>')
        else:
            warn(f"preview missing: {png.relative_to(ROOT)} — drawing a labelled placeholder")
            rows.append(f'      <div class="tile tile--fallback"><span>{label}</span></div>')
    return "\n".join(rows)


def write_card() -> bool:
    head("card source")
    html = (CARD_HTML
            .replace("__FONT_CSS__", font_css())
            .replace("__CARD_CSS__", CARD_CSS)
            .replace("__TILES__", tiles_html()))
    try:
        TMP_CARD.write_text(html, encoding="utf-8")
    except OSError as exc:
        fail(f"cannot write {TMP_CARD}: {exc}")
        return False
    ok(f"wrote {TMP_CARD.relative_to(ROOT)}")
    return True


# ────────────────────────────────────────────────────────── render

class _Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):  # noqa: D401 - silence per-request logging
        pass


MEASURE_JS = """() => {
  const r = (el) => { const b = el.getBoundingClientRect();
    return {l:+b.left.toFixed(1), r:+b.right.toFixed(1), t:+b.top.toFixed(1), b:+b.bottom.toFixed(1)}; };
  const h = document.querySelector('.head');
  const f = document.querySelector('.facts');
  const st = document.querySelector('.stage');
  const fr = document.querySelector('.card__frame');
  const lines = Math.round(h.scrollHeight / parseFloat(getComputedStyle(h).lineHeight));
  return {
    headLines: lines,
    headOverflowX: h.scrollWidth - h.clientWidth,
    factsHeight: +f.getBoundingClientRect().height.toFixed(1),
    factsWrapped: f.getBoundingClientRect().height > 30,
    stage: r(st), frame: r(fr),
    serifLoaded: document.fonts.check('500 60px "Cormorant Garamond"'),
  };
}"""


def render() -> bytes | None:
    head("render 1200x630 @2x")
    srv = http.server.ThreadingHTTPServer(
        ("127.0.0.1", 0), functools.partial(_Quiet, directory=str(ROOT)))
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{port}/files/{TMP_CARD.name}"
    ok(f"temp server on {url}")
    raw = None
    try:
        from playwright.sync_api import sync_playwright
    except ImportError as exc:
        fail(f"playwright not importable: {exc}")
        return None
    try:
        with sync_playwright() as p:
            browser = None
            for kw in ({"channel": "chrome"}, {"channel": "chromium"}, {}):
                try:
                    browser = p.chromium.launch(**kw)
                    ok(f"launched {kw or 'bundled chromium'}")
                    break
                except Exception as exc:  # noqa: BLE001 - try the next option
                    warn(f"launch {kw or 'bundled chromium'} failed: {exc}")
            if browser is None:
                fail("no Chromium could be launched")
                return None
            page = browser.new_page(viewport={"width": W, "height": H},
                                    device_scale_factor=2)
            page.goto(url, wait_until="load", timeout=30000)
            try:
                page.evaluate("document.fonts.ready")
            except Exception:  # noqa: BLE001 - best effort
                pass
            page.wait_for_timeout(500)
            m = page.evaluate(MEASURE_JS)
            check_layout(m)
            raw = page.screenshot()
            browser.close()
    except Exception as exc:  # noqa: BLE001 - report, never traceback at the user
        fail(f"render raised: {exc}")
        return None
    finally:
        srv.shutdown()
        srv.server_close()
    if raw:
        ok(f"screenshot captured ({len(raw) / 1024:.0f} KB png @2x)")
    return raw


def check_layout(m: dict) -> None:
    head("layout probes")
    if m["headLines"] > 2:
        warn(f"headline wraps to {m['headLines']} lines (wanted 2)")
    else:
        ok(f"headline on {m['headLines']} line(s)")
    if m["headOverflowX"] > 0:
        fail(f"headline overflows its column by {m['headOverflowX']}px")
    else:
        ok("headline fits its column")
    if m["factsWrapped"]:
        warn(f"facts row wrapped (height {m['factsHeight']}px) — a middot may strand")
    else:
        ok(f"facts row on one line ({m['factsHeight']}px)")
    s, f = m["stage"], m["frame"]
    clearance = {'L': s["l"] - f["l"], 'R': f["r"] - s["r"],
                 'T': s["t"] - f["t"], 'B': f["b"] - s["b"]}
    tight = {k: round(v, 1) for k, v in clearance.items() if v < 8}
    if tight:
        warn(f"collage close to / over the inner frame: {tight}")
    else:
        ok("collage clears the inner frame on all sides")
    if bom := m.get("serifLoaded"):
        ok("Cormorant Garamond loaded")


def compress(raw: bytes) -> bytes | None:
    head("compress to JPEG")
    try:
        from PIL import Image
    except ImportError as exc:
        fail(f"Pillow not importable: {exc}")
        return None
    try:
        im = Image.open(io.BytesIO(raw)).convert("RGB").resize((W, H), Image.LANCZOS)
    except Exception as exc:  # noqa: BLE001
        fail(f"cannot open screenshot: {exc}")
        return None
    data = b""
    for q in (88, 84, 80, 76, 72, 68, 64, 58, 52, 46):
        buf = io.BytesIO()
        im.save(buf, "JPEG", quality=q, optimize=True, progressive=True)
        data = buf.getvalue()
        ok(f"quality {q} -> {len(data) / 1024:.0f} KB")
        if len(data) <= MAX_BYTES:
            break
    if len(data) > MAX_BYTES:
        fail(f"still {len(data) / 1024:.0f} KB at quality 46 (limit {MAX_BYTES / 1024:.0f} KB)")
        return None
    try:
        OG_FILE.write_bytes(data)
    except OSError as exc:
        fail(f"cannot write {OG_FILE}: {exc}")
        return None
    ok(f"wrote {OG_FILE.relative_to(ROOT)} ({len(data) / 1024:.1f} KB)")
    return data


# ────────────────────────────────────────────────────────── meta tags

META_RE = re.compile(r'<meta\s+(property|name)="([^"]+)"\s+content="([^"]*)"\s*/?>[ \t]*\n?', re.I)


def rewrite_family(html: str, prefix: str, block, attr: str) -> tuple[str, str]:
    """Replace every meta whose key starts with `prefix` with one canonical block."""
    canonical = "".join(f'<meta {attr}="{k}" content="{v}">\n' for k, v in block)
    hits = [m for m in META_RE.finditer(html) if m.group(2).startswith(prefix)]
    if hits:
        start, end = hits[0].start(), hits[-1].end()
        return html[:start] + canonical + html[end:], "updated"
    marker = "</head>"
    if marker not in html:
        return html, "no-head"
    i = html.index(marker)
    return html[:i] + canonical + html[i:], "inserted"


def update_pages() -> None:
    head("social preview tags")
    for name in PAGES:
        path = FILES / name
        if not path.is_file():
            fail(f"missing page: {name}")
            continue
        html = path.read_text(encoding="utf-8")
        before = html
        html, a = rewrite_family(html, "og:image", OG_BLOCK, "property")
        html, b = rewrite_family(html, "twitter:image", TW_BLOCK, "name")
        if html != before:
            path.write_text(html, encoding="utf-8")
            ok(f"{name}: og:image {a}, twitter:image {b}")
        else:
            ok(f"{name}: already current")
    # demo subpages keep their own previews, bumped to v=18
    changed = 0
    for path in sorted(FILES.glob("demos/*/*.html")):
        text = path.read_text(encoding="utf-8")
        new = re.sub(r'(/previews/(?:salon|coaching|gym|atelier)\.png)(?!\?v=18)',
                     r"\1?v=18", text)
        new = new.replace("/site/demos/previews/", "/site/files/demos/previews/")
        if new != text:
            path.write_text(new, encoding="utf-8")
            changed += 1
    ok(f"demo subpages: {changed} file(s) moved to ?v=18")


def update_stubs() -> None:
    head("redirect stubs (the URLs people share)")
    for name in STUBS:
        path = ROOT / name
        if not path.is_file():
            fail(f"missing stub: {name}")
            continue
        html = path.read_text(encoding="utf-8")
        before = html
        html, a = rewrite_family(html, "og:image", OG_BLOCK, "property")
        html, b = rewrite_family(html, "twitter:image", TW_BLOCK, "name")
        if html != before:
            path.write_text(html, encoding="utf-8")
            ok(f"{name}: og:image {a}, twitter:image {b}")
        else:
            ok(f"{name}: already current")


def verify_stubs() -> None:
    head("stub verification")
    before = len(FAILS)
    for name in STUBS:
        path = ROOT / name
        if not path.is_file():
            fail(f"missing stub: {name}")
            continue
        html = path.read_text(encoding="utf-8")
        for key in ("og:image", "twitter:image"):
            m = re.search(r'<meta\s+(?:property|name)="' + re.escape(key) +
                          r'"\s+content="([^"]*)"', html, re.I)
            if not m or m.group(1) != OG_URL:
                fail(f"{name}: {key} missing or not og-card.jpg?v=18")
        if 'og:image:width" content="1200"' not in html or \
           'og:image:height" content="630"' not in html:
            fail(f"{name}: og:image is not 1200x630")
    if len(FAILS) == before:
        ok(f"{len(STUBS)} stubs serve og-card.jpg?v=18 at 1200x630")


def verify() -> None:
    head("verify")
    for name in PAGES:
        path = FILES / name
        if not path.is_file():
            continue
        html = path.read_text(encoding="utf-8")
        for key in ("og:image", "twitter:image"):
            m = re.search(r'<meta\s+(?:property|name)="' + re.escape(key) +
                          r'"\s+content="([^"]*)"', html, re.I)
            if not m:
                fail(f"{name}: no {key} tag")
            elif m.group(1) != OG_URL:
                fail(f"{name}: {key} is {m.group(1)}")
        if 'og:image:width" content="1200"' not in html or \
           'og:image:height" content="630"' not in html:
            fail(f"{name}: og:image width/height not 1200x630")
    ok("five pages point at og-card.jpg?v=18 with 1200x630")

    stale = []
    scan = sorted(FILES.rglob("*.html")) + \
        [ROOT / name for name in STUBS if (ROOT / name).is_file()]
    for path in scan:
        text = path.read_text(encoding="utf-8", errors="replace")
        for m in re.finditer(r'<meta\s+(?:property|name)="(?:og:image|twitter:image)[^"]*"'
                             r'\s+content="([^"]*)"', text, re.I):
            if "edition-hero" in m.group(1):
                stale.append(f"{path.relative_to(ROOT)}: preview meta")
        for m in re.finditer(r'<script[^>]*application/ld\+json[^>]*>(.*?)</script>',
                             text, re.S | re.I):
            if "edition-hero" in m.group(1):
                stale.append(f"{path.relative_to(ROOT)}: JSON-LD")
    if stale:
        for s in stale:
            fail(f"old image still referenced — {s}")
    else:
        ok("no edition-hero in any og:/twitter:/JSON-LD (page art left alone)")

    if OG_FILE.is_file():
        size = OG_FILE.stat().st_size
        if size > MAX_BYTES:
            fail(f"og-card.jpg is {size / 1024:.0f} KB, over the 250 KB limit")
        else:
            ok(f"og-card.jpg is {size / 1024:.1f} KB")
        try:
            from PIL import Image
            with Image.open(OG_FILE) as im:
                if im.size == (W, H):
                    ok(f"og-card.jpg is {im.size[0]}x{im.size[1]}")
                else:
                    fail(f"og-card.jpg is {im.size}, wanted {(W, H)}")
        except Exception as exc:  # noqa: BLE001
            fail(f"cannot read og-card.jpg: {exc}")
    else:
        fail("og-card.jpg was not created")


# ────────────────────────────────────────────────────────── main

def main() -> int:
    for required in (FILES / "index.html", FILES):
        if not required.exists():
            print(f"not a Salian Builds checkout: {required} missing", file=sys.stderr)
            return 2

    print("Salian Builds · OG card build")

    # clean up a leftover from an earlier attempt
    legacy = FILES / "_ogcard.html"
    if legacy.exists():
        legacy.unlink()
        ok("removed stale files/_ogcard.html")

    raw = None
    if write_card():
        raw = render()
    if raw:
        compress(raw)
    else:
        fail("no screenshot — og-card.jpg left untouched")

    if TMP_CARD.exists():
        TMP_CARD.unlink()
        ok("removed temp card source")

    update_pages()
    update_stubs()
    verify()
    verify_stubs()

    head("summary")
    if FAILS:
        for f in FAILS:
            print(f"  FAIL  {f}")
        print(f"\n{len(FAILS)} step(s) failed — nothing to commit until they pass.")
        return 1
    print("  all steps passed.")
    print("\nnext: review files/og-card.jpg, then")
    print("  git add files/og-card.jpg files/index.html files/how-it-works.html \\")
    print("          files/demos/index.html files/privacy.html files/terms.html \\")
    print("          files/demos/*/*.html")
    print("  git commit -m 'Replace the social preview with a purpose-built OG card.'")
    print("  git push origin HEAD:main")
    return 0


if __name__ == "__main__":
    sys.exit(main())
