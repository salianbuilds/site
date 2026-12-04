/* ═══════════════════════════════════════════════════════════════════════
   SALIAN BUILDS · EDITION 01 · ENGINE
   Lenis + GSAP/ScrollTrigger. Bilingual copy, chapter rail, pinned
   manuscript, horizontal archive, stroke-drawn geometry, cursor, drawer.
   Everything degrades to a readable, static document.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var clamp = function (min, val, max) { return Math.min(max, Math.max(min, val)); };

  /* ─── Quote form config ─── */
  var WEB3FORMS_ACCESS_KEY = 'YOUR_WEB3FORMS_ACCESS_KEY';
  var WHATSAPP_NUMBER = '919004910077';
  var WHATSAPP_QUOTE_TEXT = 'Hi Chirag, I\'d like to get a quote for a website for my business.';

  /* Every pinned CDN is checked before boot; unpkg is the second source.
     Each script is checked against its published SRI hash, so a tampered
     or substituted file is refused even though the page still renders.
     If a library cannot load at all, boot still renders a readable page. */
  var SRI = {
    'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js': 'sha384-g4NTh/Iv5PPU4xPyhEWqPcwtNXOvdaDI8LLnyYfyNZOjKJeYQyjzQ9X5275eBjpt',
    'https://unpkg.com/gsap@3.12.5/dist/gsap.min.js': 'sha384-g4NTh/Iv5PPU4xPyhEWqPcwtNXOvdaDI8LLnyYfyNZOjKJeYQyjzQ9X5275eBjpt',
    'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js': 'sha384-Z3REaz79l2IaAZqJsSABtTbhjgOUYyV3p90XNnAPCSHg3EMTz1fouunq9WZRtj3d',
    'https://unpkg.com/gsap@3.12.5/dist/ScrollTrigger.min.js': 'sha384-Z3REaz79l2IaAZqJsSABtTbhjgOUYyV3p90XNnAPCSHg3EMTz1fouunq9WZRtj3d',
    'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/Flip.min.js': 'sha384-CHvG5TSBYWY4gs18D+se5IrGOZ6r8JlhAWob7LbkaUcfqD8PWzaYz2pqZdH7LsXQ',
    'https://unpkg.com/gsap@3.12.5/dist/Flip.min.js': 'sha384-CHvG5TSBYWY4gs18D+se5IrGOZ6r8JlhAWob7LbkaUcfqD8PWzaYz2pqZdH7LsXQ',
    'https://cdn.jsdelivr.net/npm/lenis@1.1.18/dist/lenis.min.js': 'sha384-tKsJDT6PlUI0pSBt9/sBKJluKgA19/a6mBrDsZaXotLB4ZYfMGM6xt6/WgGpYhTm',
    'https://unpkg.com/lenis@1.1.18/dist/lenis.min.js': 'sha384-tKsJDT6PlUI0pSBt9/sBKJluKgA19/a6mBrDsZaXotLB4ZYfMGM6xt6/WgGpYhTm',
    'https://cdn.jsdelivr.net/npm/split-type@0.3.4/umd/index.min.js': 'sha384-wQImCCD/id1jPTwSloatzKlEpnEAQ5aH8H2Ud27FnNcJ1lf2+hB75ctoWnWxyD8X',
    'https://unpkg.com/split-type@0.3.4/umd/index.min.js': 'sha384-wQImCCD/id1jPTwSloatzKlEpnEAQ5aH8H2Ud27FnNcJ1lf2+hB75ctoWnWxyD8X',
    'https://cdn.jsdelivr.net/npm/lucide@0.468.0/dist/umd/lucide.min.js': 'sha384-uTYyvsSSUZeaPhb5RbKlQa0zY/WpX/QHfvg2mczXyBQOpkWPEDy9lczyp+w7SKXu',
    'https://unpkg.com/lucide@0.468.0/dist/umd/lucide.min.js': 'sha384-uTYyvsSSUZeaPhb5RbKlQa0zY/WpX/QHfvg2mczXyBQOpkWPEDy9lczyp+w7SKXu'
  };
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var el = doc.createElement('script');
      el.src = src;
      el.async = true;
      if (SRI[src]) { el.integrity = SRI[src]; el.crossOrigin = 'anonymous'; }
      el.onload = function () { resolve(true); };
      el.onerror = function () { reject(new Error('Could not load ' + src)); };
      doc.head.appendChild(el);
    });
  }
  function ensure(name, cdn, fallback) {
    if (window[name]) return Promise.resolve(true);
    return loadScript(cdn).catch(function () { return loadScript(fallback); })
      .catch(function () { return false; });
  }
  function renderLucide() {
    if (window.lucide && window.lucide.createIcons) {
      try { window.lucide.createIcons({ attrs: { 'stroke-width': 1.25 } }); } catch (e) {}
    }
  }

  ensure('gsap',
    'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js',
    'https://unpkg.com/gsap@3.12.5/dist/gsap.min.js'
  ).then(function () {
    return Promise.all([
      ensure('ScrollTrigger', 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js', 'https://unpkg.com/gsap@3.12.5/dist/ScrollTrigger.min.js'),
      ensure('Lenis', 'https://cdn.jsdelivr.net/npm/lenis@1.1.18/dist/lenis.min.js', 'https://unpkg.com/lenis@1.1.18/dist/lenis.min.js'),
      ensure('Flip', 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/Flip.min.js', 'https://unpkg.com/gsap@3.12.5/dist/Flip.min.js'),
      ensure('SplitType', 'https://cdn.jsdelivr.net/npm/split-type@0.3.4/umd/index.min.js', 'https://unpkg.com/split-type@0.3.4/umd/index.min.js'),
      ensure('lucide', 'https://cdn.jsdelivr.net/npm/lucide@0.468.0/dist/umd/lucide.min.js', 'https://unpkg.com/lucide@0.468.0/dist/umd/lucide.min.js')
    ]);
  }).then(boot, boot);

  function boot() {
    renderLucide();

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(pointer: fine)').matches;
  var hover = window.matchMedia('(hover: hover)').matches;
  var coarse = window.matchMedia('(pointer: coarse)').matches;
  var pointerMotion = fine && hover && !reduce;
  var gsap = window.gsap;
  var ST = window.ScrollTrigger;
  var motion = !!(gsap && ST) && !reduce;

  /* ── matrix decode: scroll-driven copy resolves out of noise ── */
  var MATRIX_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+=<>/';
  var matrixRuns = [];

  function matrixNodes(el) {
    var nodes = [];
    if (!el || !el.childNodes || !doc.createTreeWalker) return nodes;
    var walker = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false);
    var node;
    while ((node = walker.nextNode())) {
      var parent = node.parentNode;
      if (!node.nodeValue || !/\S/.test(node.nodeValue)) continue;
      if (parent && parent.closest && parent.closest('.facts')) continue;
      nodes.push(node);
    }
    return nodes;
  }

  function cancelMatrixRun(run) {
    if (!run) return;
    if (run.raf) cancelAnimationFrame(run.raf);
    run.raf = 0;
    if (run.restore) run.restore();
    var at = matrixRuns.indexOf(run);
    if (at > -1) matrixRuns.splice(at, 1);
  }

  function cancelMatrix() {
    while (matrixRuns.length) cancelMatrixRun(matrixRuns[matrixRuns.length - 1]);
  }

  function matrixText(el, duration) {
    if (!el || reduce || !window.requestAnimationFrame) return;
    var nodes = matrixNodes(el);
    if (!nodes.length) return;
    if (el.__matrix) cancelMatrixRun(el.__matrix);
    var finals = nodes.map(function (n) { return n.nodeValue; });
    var run = {
      raf: 0,
      restore: function () {
        nodes.forEach(function (n, i) { n.nodeValue = finals[i]; });
      }
    };
    el.__matrix = run;
    matrixRuns.push(run);
    var started = performance.now();
    var dur = duration || 680;

    function frame(now) {
      var t = Math.min(1, (now - started) / dur);
      nodes.forEach(function (node, i) {
        var src = finals[i];
        var out = '';
        for (var c = 0; c < src.length; c++) {
          var ch = src.charAt(c);
          if (!/[A-Za-z0-9]/.test(ch)) { out += ch; continue; }
          out += (c / src.length < t - 0.15) ? ch : MATRIX_GLYPHS.charAt((Math.random() * MATRIX_GLYPHS.length) | 0);
        }
        node.nodeValue = out;
      });
      if (t < 1) { run.raf = requestAnimationFrame(frame); return; }
      run.restore();
      run.raf = 0;
      var at = matrixRuns.indexOf(run);
      if (at > -1) matrixRuns.splice(at, 1);
      if (el.__matrix === run) el.__matrix = null;
    }
    run.raf = requestAnimationFrame(frame);
  }

  if (ST) ST.config({ ignoreMobileResize: true });
  if (motion) {
    gsap.registerPlugin(ST);
    if (window.Flip) gsap.registerPlugin(window.Flip);
  }

  /* ─────────────────────────────────────────────────────── language */
  var lang = 'en';
  try { lang = localStorage.getItem('sb-lang') || 'en'; } catch (e) { lang = 'en'; }
  if (lang !== 'en' && lang !== 'hi' && lang !== 'mr') lang = 'en';

  /* Cards that a scroll-scrub tween also transforms must never be handed to
     Flip: both systems write `transform` on the element and the card is flung
     to the wrong grid cell. Scrub-owned elements carry `.sb-scrub`. */
  var FLIP_SELECTOR = '.pkg:not(.sb-scrub), .build:not(.sb-scrub), .step:not(.sb-scrub), .costs li:not(.sb-scrub)';

  function applyLang(next) {
    var languageChanged = next !== lang;
    lang = next;
    var flipEls = (languageChanged && motion && window.Flip && Flip.getState)
      ? $$(FLIP_SELECTOR)
      : [];
    var flipState = flipEls.length ? Flip.getState(flipEls) : null;
    cancelMatrix();
    root.setAttribute('data-lang', next);
    $$('[data-hi], [data-mr]').forEach(function (el) {
      if (!el.dataset.en) el.dataset.en = el.textContent;
      var text;
      if (next === 'hi') text = el.dataset.hi;
      else if (next === 'mr') text = el.dataset.mr;
      else text = el.dataset.en;
      if (text == null) text = el.dataset.en;
      if (text != null) el.textContent = text;
      el.setAttribute('lang', next === 'hi' ? 'hi' : (next === 'mr' ? 'mr' : 'en'));
    });
    $$('[data-lang-btn]').forEach(function (btn) {
      var on = btn.getAttribute('data-lang-btn') === next;
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    try { localStorage.setItem('sb-lang', next); } catch (e) {}
    if (flipState) {
      Flip.from(flipState, { duration: 0.55, ease: 'power2.inOut', prune: true });
    }
    if (ST) ST.refresh();
    doc.dispatchEvent(new CustomEvent('sb:langchange', { detail: { lang: next } }));
  }

  $$('[data-lang-btn]').forEach(function (btn) {
    btn.addEventListener('click', function () { applyLang(btn.getAttribute('data-lang-btn')); });
  });

  /* ─────────────────────────────────────────────── smooth scrolling */
  var lenis = null;
  if (window.Lenis && !reduce && !coarse) {
    try {
      lenis = new window.Lenis({
        duration: 1.1,
        easing: function (t) { return 1 - Math.pow(1 - t, 4); },
        smoothWheel: true,
        wheelMultiplier: 0.85,
        touchMultiplier: 1.4
      });
      if (gsap) {
        gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
        gsap.ticker.lagSmoothing(0);
      } else {
        (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
      }
      if (ST) lenis.on('scroll', ST.update);
    } catch (e) { lenis = null; }
  }

  var topbar = $('#topbar');
  function topbarOffset() { return topbar ? topbar.offsetHeight : 70; }

  function scrollToEl(el) {
    if (!el) return;
    var top = el.getBoundingClientRect().top + window.pageYOffset - topbarOffset() - 8;
    if (lenis) lenis.scrollTo(top, { duration: 1.4 });
    else window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
  }

  doc.addEventListener('click', function (event) {
    var link = event.target.closest && event.target.closest('a[href^="#"]');
    if (!link) return;
    var hash = link.getAttribute('href');
    if (!hash || hash.length < 2) return;
    var target = doc.getElementById(hash.slice(1));
    if (!target) return;
    event.preventDefault();
    closeMenu();
    scrollToEl(target);
    if (history.replaceState) history.replaceState(null, '', hash);
  });

  /* ─────────────────────────────────────────────────── mobile menu */
  var menu = $('#mobile-menu');
  var menuBtn = $('.menu-btn');
  var menuOpen = false;
  var lastFocus = null;

  function openMenu() {
    if (!menu || menuOpen) return;
    menuOpen = true;
    lastFocus = doc.activeElement;
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'true');
    root.classList.add('is-locked');
    doc.body.classList.add('is-locked');
    if (lenis) lenis.stop();
    var first = $('.mobilemenu__close', menu);
    if (first) first.focus();
  }
  function closeMenu() {
    if (!menu || !menuOpen) return;
    menuOpen = false;
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    root.classList.remove('is-locked');
    if (!drawerOpen) doc.body.classList.remove('is-locked');
    if (lenis && !drawerOpen) lenis.start();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      if (menuOpen) closeMenu(); else openMenu();
    });
  }
  if (menu) {
    $$('[data-menu-close]', menu).forEach(function (b) { b.addEventListener('click', closeMenu); });
  }

  /* ─────────────────────────────────────────────────────────── reveal */
  if (gsap) {
    $$('[data-reveal-lines]').forEach(function (el) {
      if (!$('.reveal-mask', el)) {
        var mask = doc.createElement('span');
        var inner = doc.createElement('span');
        mask.className = 'reveal-mask';
        inner.className = 'reveal-in';
        while (el.firstChild) inner.appendChild(el.firstChild);
        mask.appendChild(inner);
        el.appendChild(mask);
      }
      if (motion) {
        gsap.from($('.reveal-in', el), {
          yPercent: 108,
          duration: .95,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        });
      }
    });
  }

  /* ───────────────────────────────────────────────────── hero entrance */
  if (motion) {
    var hero = $('.hero');
    if (hero) {
      var firstVisit = true;
      try {
        firstVisit = !sessionStorage.getItem('sb-entered');
        sessionStorage.setItem('sb-entered', '1');
      } catch (e) { firstVisit = true; }

      /* preloader overlay */
      var preloader = null;
      if (firstVisit) {
        preloader = doc.createElement('div');
        preloader.className = 'preloader';
        preloader.innerHTML =
          '<div class="preloader__grain"></div>' +
          '<svg class="preloader__arch" viewBox="0 0 1000 420" preserveAspectRatio="none" aria-hidden="true"><path d="M4,418 L4,250 C4,196 40,150 96,141 C112,86 168,44 236,36 C262,8 306,8 332,30 C370,2 420,2 458,30 C484,8 528,8 554,36 C622,44 678,86 694,141 C750,150 786,196 786,250 L786,418"/><path class="arch-inner" d="M996,418 L996,250 C996,196 960,150 904,141 C888,86 832,44 764,36 C738,8 694,8 668,30 C630,2 580,2 542,30 C516,8 472,8 446,36 C378,44 322,86 306,141 C250,150 214,196 214,250 L214,418"/></svg>' +
          '<svg class="preloader__yantra" viewBox="0 0 600 600" aria-hidden="true"><use href="#mandala"/></svg>' +
          '<p class="preloader__meta">सालियन बिल्ड्स · EDITION 01</p>' +
          '<p class="preloader__counter"><span class="preloader__num">00</span><span class="preloader__pct">%</span></p>';
        doc.body.appendChild(preloader);

        /* draw arch strokes */
        var archPaths = $$('.preloader__arch path');
        archPaths.forEach(function (p, i) {
          var len = 0;
          try { len = p.getTotalLength(); } catch (e) { len = 2200; }
          gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
        });

        /* counter 00 -> 100 */
        var counterObj = { n: 0 };
        gsap.to(counterObj, {
          n: 100, duration: 0.85, ease: 'power2.inOut',
          onUpdate: function () {
            var v = Math.round(counterObj.n);
            var el = $('.preloader__num', preloader);
            if (el) el.textContent = (v < 10 ? '0' : '') + v;
          }
        });

        /* draw arch */
        archPaths.forEach(function (p, i) {
          var len = 0;
          try { len = p.getTotalLength(); } catch (e) { len = 2200; }
          gsap.to(p, { strokeDashoffset: 0, duration: 0.85, ease: 'power2.inOut', delay: 0.05 + i * 0.1 });
        });
      }

      /* hero scrubbed parallax (always) */
      gsap.to('.hero__sky', {
        yPercent: 25, scale: 1.08, ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 1 }
      });
      gsap.to('.hero__scene', {
        yPercent: 9, scale: 1.06, ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .8 }
      });
      gsap.to('.hero__frame', {
        scale: .94, opacity: .15, ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .8 }
      });
      gsap.to('.hero__inner', {
        y: 64, opacity: .22, ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .9 }
      });
      gsap.to('.hero__arch', {
        yPercent: 10, opacity: .1, ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 1 }
      });
      gsap.to('.hero__lotus--l', {
        y: -60, rotation: -12, ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 1.2 }
      });
      gsap.to('.hero__lotus--r', {
        y: 90, rotation: 14, ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 1.4 }
      });

      /* heraldic arch draws itself on arrival */
      $$('.hero__arch path').forEach(function (p, i) {
        var len = 0;
        try { len = p.getTotalLength(); } catch (e) { len = 2200; }
        gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, {
          strokeDashoffset: 0, duration: 2.4, delay: .25 + i * .18, ease: 'power2.inOut'
        });
      });

      /* background parallax: the plate drifts against the cursor, the lamp follows it */
      var plateEl = $('.hero__bg-plate');
      if (plateEl && !coarse && window.innerWidth >= 768) {
        (function initHeroParallax() {
          gsap.set(plateEl, { scale: 1.04 });
          var toX = gsap.quickTo(plateEl, 'x', { duration: .85, ease: 'power3.out' });
          var toY = gsap.quickTo(plateEl, 'y', { duration: .85, ease: 'power3.out' });
          var lampEl = $('.hero__lamp');
          var lampX = lampEl ? gsap.quickTo(lampEl, 'x', { duration: .8, ease: 'power3.out' }) : null;
          var lampY = lampEl ? gsap.quickTo(lampEl, 'y', { duration: .8, ease: 'power3.out' }) : null;

          hero.addEventListener('pointermove', function (e) {
            var r = hero.getBoundingClientRect();
            var nx = ((e.clientX - r.left) / r.width - .5) * 2;
            var ny = ((e.clientY - r.top) / r.height - .5) * 2;
            toX(-nx * 14); toY(-ny * 14);
            if (lampX) { lampX(e.clientX - r.left - r.width / 2); lampY(e.clientY - r.top - r.height / 2); }
          }, { passive: true });

          hero.addEventListener('pointerleave', function () {
            toX(0); toY(0);
            if (lampX) { lampX(0); lampY(0); }
          }, { passive: true });
        })();
      }

      /* entry choreography */
      function runHeroReveal(delay) {
        var tl = gsap.timeline({ defaults: { ease: 'power4.out' }, delay: delay || 0 });
        /* the painted border settles first, then the type rises into the void */
        tl.from('.hero__bg-plate', { opacity: 0, scale: 1.1, duration: 1.8, ease: 'power3.out' }, 0)
          .from('.hero__arch', { opacity: 0, duration: 1.4 }, 0.2)
          .from('.hero__frame', { scale: .975, duration: 1.6 }, 0.2)
          .from('.hero__lotus', { scale: .85, opacity: 0, duration: 1.0, stagger: .1 }, 0.4)
          .from('.hero__topline, .hero__frame', { opacity: 0, duration: 1.2 }, 0.5);

        var ui = gsap.timeline({ defaults: { ease: 'power4.out' } });
        ui.from('.hero__lockup .hero__line-in', { yPercent: 112, duration: 1.15, stagger: .08 }, 0)
          .from('.hero__hi', { y: 18, opacity: 0, duration: .9 }, 0.55)
          .from('.hero__statement .hero__line-in', { yPercent: 115, duration: .95, stagger: .07 }, 0.5)
          .from('.hero__lede, .hero__status, .hero__actions, .hero__scroll', {
            y: 22, opacity: 0, duration: .9, stagger: .07
          }, 0.35)
          .from('.topbar, .rail', { opacity: 0, x: -15, duration: 1.0, stagger: .05 }, 0.1);

        tl.add(ui, 0.62);
      }

      if (firstVisit && preloader) {
        gsap.set('.hero__inner, .hero__frame, .hero__arch, .hero__lotus, .topbar, .rail', { opacity: 0 });
        var startCurtain = function () {
          var master = gsap.timeline();
          master.to(preloader, {
            yPercent: -100, duration: 0.85, ease: 'power4.inOut',
            onComplete: function () { preloader.remove(); }
          });
          master.add(function () {
            gsap.set('.hero__inner, .hero__frame, .hero__arch, .hero__lotus, .topbar, .rail', { opacity: 1 });
            runHeroReveal(0);
          }, '+=0.05');
        };
        var curtainStarted = false;
        var startCurtainOnce = function () {
          if (curtainStarted) return;
          curtainStarted = true;
          gsap.delayedCall(0.9, startCurtain);
        };
        if (document.readyState === 'complete') {
          startCurtainOnce();
        } else {
          window.addEventListener('load', startCurtainOnce, { once: true });
          /* load may never settle on slow connections: never trap the reader */
          setTimeout(startCurtainOnce, 4000);
        }
      } else {
        /* subsequent visit: fast 0.35s veil */
        var fastVeil = doc.createElement('div');
        fastVeil.className = 'veil is-in';
        doc.body.appendChild(fastVeil);
        gsap.to(fastVeil, { opacity: 0, duration: 0.35, ease: 'power2.out', onComplete: function () { fastVeil.remove(); } });
        runHeroReveal(0.1);
      }
    }
  }

  /* ──────────────────────────────────────────── geometry + background */
  if (motion) {
    gsap.to('.hero__mandala, .chapter__mandala, .contact__mandala', {
      rotation: 180, ease: 'none',
      scrollTrigger: { trigger: doc.documentElement, start: 'top top', end: 'bottom bottom', scrub: 1.5 }
    });

    $$('.chapter').forEach(function (sec) {
      var n = $('[data-num]', sec);
      if (n) {
        gsap.fromTo(n, { y: -70 }, {
          y: 70, ease: 'none',
          scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true }
        });
      }
    });

    var ambient = $('.ambient');
    if (ambient) {
      gsap.to(ambient, {
        backgroundColor: '#13101C', ease: 'none',
        scrollTrigger: { trigger: '#creations', start: 'top 78%', end: 'top 22%', scrub: true }
      });
      gsap.to(ambient, {
        backgroundColor: '#0C0A09', ease: 'none',
        scrollTrigger: { trigger: '#epilogue', start: 'top 70%', end: 'top 10%', scrub: true }
      });
    }

    /* hairline frames and arches draw with the scroll */
    $$('[data-draw-frame]').forEach(function (frame) {
      $$('path', frame).forEach(function (p, i) {
        var len = 0;
        try { len = p.getTotalLength(); } catch (e) { len = 800; }
        gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, {
          strokeDashoffset: 0, ease: 'none',
          scrollTrigger: {
            trigger: frame.closest('.artifact') || frame,
            start: 'top 92%', end: 'top 45%', scrub: 1.2
          }
        });
      });
    });
  }

  /* ──────────────────────────────────────────── craft: pinned manuscript */
  if (motion) {
    var mm = gsap.matchMedia();

    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', function () {
      var craft = $('#craft');
      if (!craft) return;

      craft.classList.add('is-pinned');
      var panels = $$('.craft__panel', craft);
      var arts = $$('.artifact', craft);
      var pips = $$('.craft__pips i', craft);
      var cHi = $('.craft__counter-hi', craft);
      var cEn = $('.craft__counter-en', craft);
      var nums = [['०१', '01'], ['०२', '02'], ['०३', '03']];

      if (panels[0]) panels[0].classList.add('is-active');
      if (arts[0]) arts[0].classList.add('is-active');
      gsap.set(panels.slice(1), { autoAlpha: 0, y: 26 });
      gsap.set(arts.slice(1), { autoAlpha: 0, clipPath: 'inset(100% 0% 0% 0%)', scale: 1.06 });

      var total = panels.length;
      var span = (total - 1) + 0.22;   /* seconds of timeline = scroll units */
      var idx = 0;

      function setStep(n) {
        if (n === idx) return;
        idx = n;
        if (cHi) cHi.textContent = nums[n][0];
        if (cEn) cEn.textContent = nums[n][1];
        pips.forEach(function (d, k) { d.classList.toggle('is-on', k === n); });
        panels.forEach(function (p, k) { p.classList.toggle('is-active', k === n); });
        arts.forEach(function (a, k) { a.classList.toggle('is-active', k === n); });
        matrixText(panels[n]);
        matrixText(arts[n]);
      }

      var tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: craft,
          start: 'top top',
          end: '+=260%',
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: function (self) {
            setStep(clamp(0, Math.floor(self.progress * span), total - 1));
          }
        }
      });

      for (var i = 1; i < total; i++) {
        (function (index) {
          tl.to(panels[index - 1], { autoAlpha: 0, y: -22, duration: .18 }, index - .18)
            .fromTo(panels[index], { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: .22 }, index)
            .to(arts[index - 1], { autoAlpha: 0, duration: .16 }, index - .16)
            .fromTo(arts[index],
              { autoAlpha: 0, clipPath: 'inset(100% 0% 0% 0%)', scale: 1.04 },
              { autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: .3 }, index);
        })(i);
      }

      return function () {
        craft.classList.remove('is-pinned');
        idx = 0;
        pips.forEach(function (d, k) { d.classList.toggle('is-on', k === 0); });
        if (cHi) cHi.textContent = nums[0][0];
        if (cEn) cEn.textContent = nums[0][1];
        cancelMatrix();
        $$('.craft__panel,.artifact', craft).forEach(function (el) {
          el.classList.remove('is-active');
          gsap.set(el, { clearProps: 'transform,opacity,visibility,clipPath' });
        });
        gsap.set(panels[0], { autoAlpha: 1 });
        gsap.set(arts[0], { autoAlpha: 1 });
      };
    });

    /* ─────────────────────────────────── archive: horizontal royal track */
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', function () {
      var arch = $('#architecture');
      if (!arch) return;
      var track = $('.archive__track', arch);
      var viewport = $('.archive__viewport', arch);
      if (!track) return;

      arch.classList.add('is-pinned');
      if (viewport) viewport.style.overflow = 'hidden';

      var distance = function () { return Math.max(0, track.scrollWidth - (viewport ? viewport.clientWidth : window.innerWidth)); };
      var fill = $('.archive__progress-fill', arch);
      var count = $('.archive__count-now', arch);

      var tween = gsap.to(track, {
        x: function () { return -distance(); },
        ease: 'none',
        scrollTrigger: {
          trigger: arch,
          start: 'top top',
          end: function () { return '+=' + distance(); },
          pin: true,
          scrub: lenis ? true : 0.4,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: function (self) {
            if (fill) fill.style.transform = 'scaleX(' + self.progress + ')';
            if (count) count.textContent = '0' + clamp(1, Math.round(self.progress * 3) + 1, 4);
          }
        }
      });

      $$('.pkg', arch).forEach(function (card) {
        var img = $('img', card);
        if (img) {
          gsap.fromTo(img, { xPercent: -4 }, {
            xPercent: 4, ease: 'none',
            scrollTrigger: {
              trigger: card, containerAnimation: tween,
              start: 'left right', end: 'right left', scrub: true
            }
          });
        }
        ST.create({
          trigger: card,
          containerAnimation: tween,
          start: 'left 82%',
          end: 'right 18%',
          onEnter: function () { card.classList.add('is-lit'); },
          onEnterBack: function () { card.classList.add('is-lit'); },
          onLeave: function () { card.classList.remove('is-lit'); },
          onLeaveBack: function () { card.classList.remove('is-lit'); }
        });
      });

      /* horizontal wheel support for track */
      var onWheelArchive = function (e) {
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
          e.preventDefault();
          var st = ST.getAll().find(function (t) { return t.trigger === arch; });
          if (st) {
            var prog = st.progress;
            var maxScroll = distance();
            var newProg = Math.max(0, Math.min(1, prog + e.deltaX / maxScroll));
            st.scroll(newProg * (st.end - st.start) + st.start);
          }
        }
      };
      viewport.addEventListener('wheel', onWheelArchive, { passive: false });

      var refreshArchive = function () { ST.refresh(); };
      window.addEventListener('load', refreshArchive, { once: true });
      var ro = null;
      var roTimer = null;
      if (typeof ResizeObserver !== 'undefined' && viewport) {
        ro = new ResizeObserver(function () {
          clearTimeout(roTimer);
          roTimer = setTimeout(function () { ST.refresh(); }, 120);
        });
        ro.observe(track);
        ro.observe(viewport);
      }

      return function () {
        arch.classList.remove('is-pinned');
        if (ro) ro.disconnect();
        clearTimeout(roTimer);
        if (viewport) {
          viewport.style.overflow = '';
          viewport.removeEventListener('wheel', onWheelArchive, { passive: false });
        }
        gsap.set(track, { clearProps: 'transform' });
        if (fill) fill.style.transform = 'scaleX(0)';
        gsap.set($$('.pkg', arch), { clearProps: 'all' });
      };
    });

    /* ────────────────────────── creations: one-screen horizontal track */
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', function () {
      var sec = $('#creations');
      if (!sec) return;
      var track = $('.bento', sec);
      var viewport = $('.creations__viewport', sec);
      if (!track || !viewport) return;

      sec.classList.add('is-pinned');
      viewport.style.overflow = 'hidden';

      var distance = function () {
        return Math.max(0, track.scrollWidth - viewport.clientWidth);
      };

      var tween = gsap.to(track, {
        x: function () { return -distance(); },
        ease: 'none',
        scrollTrigger: {
          trigger: sec,
          start: 'top top',
          end: function () { return '+=' + distance(); },
          pin: true,
          scrub: lenis ? true : 0.4,
          anticipatePin: 1,
          invalidateOnRefresh: true
        }
      });

      $$('.build', sec).forEach(function (card) {
        var img = $('.build__shot img', card);
        if (img) {
          gsap.fromTo(img, { xPercent: -3 }, {
            xPercent: 3, ease: 'none',
            scrollTrigger: {
              trigger: card, containerAnimation: tween,
              start: 'left right', end: 'right left', scrub: true
            }
          });
        }
      });

      var refreshSamples = function () { ST.refresh(); };
      window.addEventListener('load', refreshSamples, { once: true });
      var roS = null;
      var roTimerS = null;
      if (typeof ResizeObserver !== 'undefined') {
        roS = new ResizeObserver(function () {
          clearTimeout(roTimerS);
          roTimerS = setTimeout(function () { ST.refresh(); }, 120);
        });
        roS.observe(track);
        roS.observe(viewport);
      }

      return function () {
        sec.classList.remove('is-pinned');
        if (roS) roS.disconnect();
        clearTimeout(roTimerS);
        window.removeEventListener('load', refreshSamples);
        viewport.style.overflow = '';
        gsap.set(track, { clearProps: 'transform' });
        gsap.set($$('.build__shot img', sec), { clearProps: 'transform' });
      };
    });

  }

  /* ─────────────────────────────────────────────── rail + progress */
  var railItems = $$('[data-rail]');
  var railFill = $('.rail__fill');
  var ruleFill = $('.topbar__rule span');
  var barFill = $('.mob-bar__bar i');
  var barPct = $('.mob-bar__pct');
  var barLabel = $('.mob-bar__label');
  var sections = $$('main section[data-chapter]');
  if (!sections.length) {
    sections = railItems.map(function (a) {
      var href = a.getAttribute('href') || '';
      var hash = href.indexOf('#') > -1 ? href.slice(href.indexOf('#') + 1) : a.getAttribute('data-rail');
      return hash ? doc.getElementById(hash) : null;
    }).filter(Boolean);
  }

  function setActive(id) {
    railItems.forEach(function (a) {
      var on = a.getAttribute('data-rail') === id;
      a.classList.toggle('is-active', on);
      if (on) {
        a.setAttribute('aria-current', 'true');
        if (barLabel) barLabel.textContent = a.getAttribute('data-short') || a.textContent.trim();
      } else {
        a.removeAttribute('aria-current');
      }
    });
  }

  function syncScrollUi() {
    if (topbar) topbar.classList.toggle('is-scrolled', window.pageYOffset > 30);

    var probe = window.innerHeight * 0.42;
    var current = sections[0];
    sections.forEach(function (sec) {
      var r = sec.getBoundingClientRect();
      if (r.top <= probe) current = sec;
    });
    if (current) setActive(current.id);

    var max = doc.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? clamp(0, window.pageYOffset / max, 1) : 0;
    if (railFill) railFill.style.transform = 'scaleY(' + p + ')';
    if (barFill) barFill.style.transform = 'scaleX(' + p + ')';
    if (barPct) barPct.textContent = Math.round(p * 100) + '%';
    if (ruleFill) ruleFill.style.transform = 'scaleX(' + (.12 + p * .88) + ')';
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { syncScrollUi(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', syncScrollUi, { passive: true });
  if (ST) {
    ST.addEventListener('refresh', syncScrollUi);
    ST.create({ start: 0, end: 'max', onUpdate: syncScrollUi });
  }
  syncScrollUi();

  /* ─────────────────────────────────────────────────────── drawer */
  var drawer = $('#drawer');
  var drawerBody = $('#drawer-body');
  var drawerOpen = false;

  function openDrawer(id) {
    if (!drawer || !drawerBody) return;
    if (drawerOpen && drawer.dataset.openId === id) return;
    var tpl = doc.getElementById(id);
    if (!tpl) return;
    drawer.dataset.openId = id;
    drawerBody.innerHTML = '';
    var frag = tpl.content.cloneNode(true);
    var h = $('[data-drawer-title]', frag);
    if (h) h.id = 'drawer-title';
    drawerBody.appendChild(frag);
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    techLock(true);
    drawerOpen = true;
    lastFocus = doc.activeElement;
    applyLang(lang);
    if (ST) ST.refresh();
    var closeBtn = $('.drawer__close', drawer);
    if (closeBtn) closeBtn.focus();
  }
  function closeDrawer() {
    if (!drawer || !drawerOpen) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    drawerOpen = false;
    techLock(false);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function techLock(on) {
    if (on) {
      doc.body.classList.add('is-locked');
      if (lenis) lenis.stop();
    } else {
      if (!menuOpen) {
        doc.body.classList.remove('is-locked');
        if (lenis) lenis.start();
      }
    }
  }

  $$('[data-drawer]').forEach(function (el) {
    el.addEventListener('click', function (event) {
      if (event.target.closest('a')) return;
      openDrawer(el.getAttribute('data-drawer'));
    });
    el.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openDrawer(el.getAttribute('data-drawer'));
      }
    });
  });
  if (drawer) {
    $$('[data-drawer-close]', drawer).forEach(function (b) { b.addEventListener('click', closeDrawer); });
  }

  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeDrawer(); closeMenu(); }
    if (e.key !== 'Tab') return;
    var scope = drawerOpen ? drawer : (menuOpen ? menu : null);
    if (!scope) return;
    var focusables = $$('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])', scope)
      .filter(function (n) { return n.offsetParent !== null; });
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ───────────────────────────────────────────── pointer physics */
  if (pointerMotion) {
    $$('.pkg, .build, .care, .contact').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });

    $$('.btn').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        btn.style.transform = 'translate(' + (dx * 5).toFixed(2) + 'px,' + (dy * 3.5).toFixed(2) + 'px)';
      });
      btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
    });

    var cursor = $('.cursor');
    var dot = $('.cursor__dot');
    var ring = $('.cursor__ring');
    if (cursor && dot && ring) {
      /* ensure cursor is the last child of body, max z-index */
      doc.body.appendChild(cursor);
      cursor.style.zIndex = '2147483647';
      root.classList.add('has-cursor');
      var tx = window.innerWidth / 2, ty = window.innerHeight / 2, rx = tx, ry = ty;
      var shown = false;
      function showCursor() {
        cursor.style.opacity = '1';
        cursor.style.visibility = 'visible';
      }
      function syncFirst(x, y) {
        tx = x; ty = y; rx = x; ry = y;
        dot.style.transform = 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%)';
        ring.style.transform = 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%)';
      }
      window.addEventListener('mousemove', function (e) {
        if (!shown) { shown = true; syncFirst(e.clientX, e.clientY); showCursor(); return; }
        tx = e.clientX; ty = e.clientY;
        dot.style.transform = 'translate(' + tx + 'px,' + ty + 'px) translate(-50%,-50%)';
        showCursor();
      }, { passive: true });
      window.addEventListener('pointermove', function (e) {
        if (!shown) { shown = true; syncFirst(e.clientX, e.clientY); showCursor(); return; }
        tx = e.clientX; ty = e.clientY;
        dot.style.transform = 'translate(' + tx + 'px,' + ty + 'px) translate(-50%,-50%)';
        showCursor();
      }, { passive: true });
      document.documentElement.addEventListener('mouseleave', function () { cursor.style.opacity = '0'; });
      window.addEventListener('focus', function () { shown = false; });
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden) { shown = false; showCursor(); }
      });
      var moveCursor = function () {
        rx += (tx - rx) * .15;
        ry += (ty - ry) * .15;
        ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px) translate(-50%,-50%)';
      };
      if (gsap && gsap.ticker) gsap.ticker.add(moveCursor);
      else (function loop() { moveCursor(); requestAnimationFrame(loop); })();
      $$('[data-cursor], .pkg, .build, .btn').forEach(function (el) {
        el.addEventListener('pointerenter', function () { cursor.classList.add('is-active'); });
        el.addEventListener('pointerleave', function () { cursor.classList.remove('is-active'); });
      });
    }
  }

  /* ─────────────────────────────────────────────────── dust + veil + next chapter */
  (function () {
    if (reduce) return;
    /* subtle 2.5D depth parallax on existing hero artwork */
    /* dust canvas */
    if (fine) {
      var canvas = doc.createElement('canvas');
      canvas.className = 'dust';
      canvas.setAttribute('aria-hidden', 'true');
      doc.body.insertBefore(canvas, doc.body.firstChild);
      var ctx = canvas.getContext('2d');
      var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
      var particles = [];
      var N = 56;
      function resize() {
        W = window.innerWidth; H = window.innerHeight;
        canvas.width = W * dpr; canvas.height = H * dpr;
        canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      function seed() {
        particles = [];
        for (var i = 0; i < N; i++) {
          particles.push({
            x: Math.random() * W, y: Math.random() * H,
            r: 0.6 + Math.random() * 1.6,
            vx: (Math.random() - 0.5) * 0.18,
            vy: -0.08 - Math.random() * 0.22,
            a: 0.15 + Math.random() * 0.4,
            phase: Math.random() * Math.PI * 2
          });
        }
      }
      resize(); seed();
      window.addEventListener('resize', function () { resize(); seed(); }, { passive: true });
      var mx = W / 2, my = H / 2;
      doc.addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });
      var t0 = performance.now();
      var drawDust = function (now) {
        var dt = Math.min(40, now - t0); t0 = now;
        ctx.clearRect(0, 0, W, H);
        for (var i = 0; i < particles.length; i++) {
          var p = particles[i];
          p.x += p.vx + (mx - W / 2) * 0.00004;
          p.y += p.vy;
          p.phase += 0.012;
          if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
          if (p.x < -10) p.x = W + 10;
          if (p.x > W + 10) p.x = -10;
          var alpha = p.a * (0.6 + 0.4 * Math.sin(p.phase));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(212,175,55,' + alpha.toFixed(3) + ')';
          ctx.fill();
        }
      };
      if (gsap && gsap.ticker) gsap.ticker.add(function (time) { drawDust(time * 1000); });
      else (function loop(now) { drawDust(now); requestAnimationFrame(loop); })(t0);
    }

    /* page transition veil */
    var veil = doc.createElement('div');
    veil.className = 'veil';
    doc.body.appendChild(veil);
    function clearTransitionVeils() {
      doc.querySelectorAll('.veil').forEach(function (overlay) {
        overlay.classList.remove('is-in');
        if (overlay === veil) {
          overlay.style.transition = 'none';
          overlay.style.opacity = '0';
          window.requestAnimationFrame(function () {
            overlay.style.removeProperty('transition');
            overlay.style.removeProperty('opacity');
          });
        } else {
          overlay.remove();
        }
      });
    }
    window.addEventListener('pagehide', clearTransitionVeils);
    window.addEventListener('pageshow', function (event) {
      if (event.persisted) clearTransitionVeils();
    });
    doc.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      var href = a.getAttribute('href');
      if (!href || href.startsWith('http') || href.startsWith('mailto') || href.startsWith('tel') || a.target === '_blank') return;
      var url = new URL(href, location.href);
      if (url.pathname === location.pathname) return;
      if (href.indexOf('.html') === -1 && href.indexOf('.htm') === -1) return;
      e.preventDefault();
      veil.classList.add('is-in');
      setTimeout(function () { window.location.href = href; }, 350);
    }, true);

    /* next chapter banner */
    var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (page === '' || page === '/') page = 'index.html';
    var map = {
      'index.html': { meta: 'अगला अध्याय · Next chapter', title: 'How it works &amp; what it costs to run', hi: 'कैसे काम होता है और खर्च', href: 'how-it-works.html' },
      'how-it-works.html': { meta: 'अगला अध्याय · Next chapter', title: 'Sample sites, and the job each one does', hi: 'नमूना साइटें', href: 'demos/index.html' },
      'terms.html': { meta: 'अगला अध्याय · Next chapter', title: 'Sample sites', hi: 'नमूना साइटें', href: 'demos/index.html' }
    };
    if (location.pathname.indexOf('/demos/') !== -1) {
      map['index.html'] = { meta: 'अगला अध्याय · Next chapter', title: 'Get in touch', hi: 'संपर्क करें', href: '../index.html#epilogue' };
    }
    var nc = map[page];
    if (page === 'index.html' && location.pathname.indexOf('/demos/') === -1) nc = null;
    if (nc) {
      var banner = doc.createElement('a');
      banner.className = 'next-chapter';
      banner.href = nc.href;
      banner.innerHTML = '<div class="wrap"><div><p class="meta">' + nc.meta + '</p><p class="nc-title">' + nc.title + ' <em>' + nc.hi + '</em></p></div><span class="nc-go">Open the chapter<i data-lucide="arrow-right" aria-hidden="true"></i></span></div>';
      var footer = doc.querySelector('footer.footer');
      if (footer && footer.parentNode) footer.parentNode.insertBefore(banner, footer);
      renderIcons();
    }

    function renderIcons() {
      if (window.lucide && window.lucide.createIcons) {
        try { window.lucide.createIcons({ attrs: { 'stroke-width': 1.25 } }); } catch (e) {}
      }
    }
    renderIcons();
  })();

  /* Allow sample cards to open the sample without hijacking their controls. */
  doc.querySelectorAll('[data-card-href]').forEach(function (card) {
    card.addEventListener('click', function (event) {
      if (event.target.closest('a,button,summary,details,input,select,textarea')) return;
      var href = card.getAttribute('data-card-href');
      var sampleLink = Array.from(card.querySelectorAll('a[href]')).find(function (link) {
        return link.getAttribute('href') === href;
      });
      if (sampleLink) sampleLink.click();
    });
  });

  /* ─────────────────────────────────────────────────── continuous motion
     Every library is driven from the same gsap.ticker rAF. Missing CDN
     libraries fall back to unpkg; if GSAP itself fails the page stays static. */
  (function () {
    if (!motion) return;

    function renderIcons(lib) {
      if (lib && lib.createIcons) {
        try { lib.createIcons({ attrs: { 'stroke-width': 1.25 } }); } catch (e) {}
      }
    }

    Promise.resolve().then(function () {
      var FlipLib = window.Flip, Split = window.SplitType, Lucide = window.lucide;
      if (FlipLib) gsap.registerPlugin(FlipLib);
      renderIcons(Lucide);

      /* English headings only: Devanagari stays whole-word / whole-line. */
      var splitPairs = [];
      function buildSplits() {
        if (!Split) return;
        $$('h1, h2, h3').forEach(function (el) {
          if (el.classList.contains('sr-only')) return;
          if (el.hasAttribute('data-reveal-lines') || el.closest('.hero__lockup, .hero__statement')) return;
          if (el.hasAttribute('data-hi') || el.querySelector('[data-hi], [lang="hi"]')) return;
          if ((el.textContent || '').trim().length < 8) return;
          try {
            var inst = new Split(el, { types: 'lines,words', lineClass: 'sb-line', wordClass: 'sb-word' });
            splitPairs.push({ el: el, inst: inst });
            gsap.from(inst.words, {
              yPercent: 112, opacity: 0, duration: .9, ease: 'power3.out', stagger: .016,
              scrollTrigger: { trigger: el, start: 'top 88%', once: true }
            });
          } catch (e) {}
        });
      }
      buildSplits();
      doc.addEventListener('sb:langchange', function () {
        splitPairs.forEach(function (pair) { try { pair.inst.revert(); } catch (e) {} });
        splitPairs.length = 0;
        setTimeout(function () { buildSplits(); renderIcons(Lucide); if (ST) ST.refresh(); }, 0);
      });

      /* Floating petals: crisp vector geometry, never a raster mask. */
      var art = $('.hero__art');
      if (art) {
        for (var i = 0; i < 7; i++) {
          var petal = doc.createElement('i');
          petal.className = 'petal';
          petal.setAttribute('aria-hidden', 'true');
          petal.style.left = (8 + i * 13.5) + '%';
          petal.style.top = (12 + (i % 3) * 19) + '%';
          petal.style.setProperty('--drift', (-80 + i * 32) + 'px');
          petal.innerHTML = '<svg viewBox="0 0 24 48" aria-hidden="true"><path d="M12 0C20 12 22 27 12 48C2 27 4 12 12 0Z"/></svg>';
          art.appendChild(petal);
        }
        gsap.to('.petal', {
          y: function (idx, el) { return parseFloat(el.style.getPropertyValue('--drift')) || 0; },
          rotation: function (idx) { return (idx % 2 ? -1 : 1) * (8 + idx * 3); },
          ease: 'none',
          scrollTrigger: { trigger: art, start: 'top top', end: 'bottom top', scrub: true }
        });
      }

      /* Scrubbed depth on the fixed ambience (works on every page). */
      $$('.ambient__pool').forEach(function (pool, idx) {
        gsap.to(pool, {
          yPercent: idx ? -18 : 22,
          xPercent: idx ? 8 : -6,
          ease: 'none',
          scrollTrigger: { trigger: doc.documentElement, start: 'top top', end: 'bottom bottom', scrub: 1.4 }
        });
      });

      /* Continuous page-level motion for the document pages and samples hub. */
      var blocks = $('.hero')
        ? $$('.care, .faq details, .contact')
        : $$('.hero--doc, .sec-head, .step, .costs li, .terms, .proof-details, .build, .contact');
      blocks.forEach(function (el) {
        el.classList.add('sb-scrub');
        gsap.fromTo(el, { y: 28 }, {
          y: 0, ease: 'none',
          scrollTrigger: { trigger: el, start: 'top 94%', end: 'top 62%', scrub: 1 }
        });
      });

      if (ST) ST.refresh();
    }).catch(function () {});
  })();

  /* ─────────────────────────────────────────────────── init + refresh */
  applyLang(lang);
  window.addEventListener('load', function () {
    if (ST) ST.refresh();
    syncScrollUi();
  });
  if (doc.fonts && doc.fonts.ready) {
    doc.fonts.ready.then(function () { if (ST) ST.refresh(); syncScrollUi(); });
  }
  window.addEventListener('resize', function () {
    if (drawerOpen) closeDrawer();
    if (menuOpen) closeMenu();
    if (ST) ST.refresh();
  });

  /* ─── Quote form (Web3Forms) ─── */
  function initQuoteForm() {
    var forms = $$('form[data-quote-form]');
    forms.forEach(function (form) {
      var status = form.querySelector('[data-quote-status]');
      var submitBtn = form.querySelector('button[type="submit"]');
      var submitLabel = submitBtn ? submitBtn.textContent : '';
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var botcheck = form.querySelector('input[name="botcheck"]');
        if (botcheck && botcheck.value) return;
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Submitting...'; }
        if (status) { status.textContent = ''; status.className = 'quote-status'; }

        var data = new FormData(form);
        var payload = {};
        data.forEach(function (v, k) { payload[k] = v; });
        payload.access_key = WEB3FORMS_ACCESS_KEY;
        payload.subject = 'New website enquiry — Salian Builds';

        var keyUnset = (WEB3FORMS_ACCESS_KEY === 'YOUR_WEB3FORMS_ACCESS_KEY');
        if (keyUnset) {
          // mailto fallback
          var name = (payload.name || '').toString();
          var email = (payload.email || '').toString();
          var phone = (payload.phone || '').toString();
          var message = (payload.message || '').toString();
          var body = encodeURIComponent('Name: ' + name + '\nEmail: ' + email + '\nPhone/WhatsApp: ' + phone + '\n\n' + message);
          var mailto = 'mailto:chiragsalian1601@gmail.com?subject=' + encodeURIComponent('Website enquiry') + '&body=' + body;
          window.location.href = mailto;
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = submitLabel; }
          if (status) { status.textContent = 'Opened your email app. Or WhatsApp me at +91 90049 10077.'; status.className = 'quote-status quote-status--ok'; }
          return;
        }

        fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }).then(function (r) { return r.json(); }).then(function (json) {
          if (json && json.success) {
            form.reset();
            if (status) { status.textContent = 'Thank you — I\'ll reply within a day with a price and timeline.'; status.className = 'quote-status quote-status--ok'; }
          } else {
            throw new Error((json && json.message) || 'Submission failed');
          }
        }).catch(function (err) {
          if (status) { status.textContent = 'Couldn\'t send just now. WhatsApp me at +91 90049 10077 or email chiragsalian1601@gmail.com.'; status.className = 'quote-status quote-status--err'; }
        }).finally(function () {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = submitLabel; }
        });
      });
    });
  }

  /* WhatsApp deep-links: ensure prefilled text */
  function initWhatsAppLinks() {
    var links = $$('a[href*="wa.me/"]');
    links.forEach(function (a) {
      try {
        var u = new URL(a.href);
        if (!u.searchParams.get('text')) {
          u.searchParams.set('text', WHATSAPP_QUOTE_TEXT);
          a.href = u.toString();
        }
      } catch (e) {}
    });
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', function () { initQuoteForm(); initWhatsAppLinks(); });
  } else {
    initQuoteForm(); initWhatsAppLinks();
  }

  window.SalianEdition = {
    refresh: function () { if (ST) ST.refresh(); syncScrollUi(); },
    open: openDrawer,
    close: closeDrawer,
    lenis: lenis,
    scrollTo: function (target) {
      var y = typeof target === 'number' ? target : (target ? target.getBoundingClientRect().top + window.pageYOffset : 0);
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
      else window.scrollTo(0, y);
      if (ST) ST.update();
      syncScrollUi();
    }
  };
  }
})();
