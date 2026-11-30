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

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(pointer: fine)').matches;
  var gsap = window.gsap;
  var ST = window.ScrollTrigger;
  var motion = !!(gsap && ST) && !reduce;

  if (ST) ST.config({ ignoreMobileResize: true });
  if (motion) gsap.registerPlugin(ST);

  /* ─────────────────────────────────────────────────────── language */
  var lang = 'en';
  try { lang = localStorage.getItem('sb-lang') || 'en'; } catch (e) { lang = 'en'; }

  function applyLang(next) {
    lang = next;
    root.setAttribute('data-lang', next);
    $$('[data-hi]').forEach(function (el) {
      if (!el.dataset.en) el.dataset.en = el.textContent;
      var text = next === 'hi' ? el.dataset.hi : el.dataset.en;
      if (text != null) el.textContent = text;
      el.setAttribute('lang', next === 'hi' ? 'hi' : 'en');
    });
    $$('[data-lang-btn]').forEach(function (btn) {
      var on = btn.getAttribute('data-lang-btn') === next;
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    try { localStorage.setItem('sb-lang', next); } catch (e) {}
    if (ST) ST.refresh();
  }

  $$('[data-lang-btn]').forEach(function (btn) {
    btn.addEventListener('click', function () { applyLang(btn.getAttribute('data-lang-btn')); });
  });

  /* ─────────────────────────────────────────────── smooth scrolling */
  var lenis = null;
  if (window.Lenis && !reduce) {
    try {
      lenis = new window.Lenis({
        duration: 1.25,
        easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.6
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
      var tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
      tl.from('.hero__lockup .hero__line-in', { yPercent: 112, duration: 1.15, stagger: .08 }, .1)
        .from('.hero__hi', { y: 18, opacity: 0, duration: .9 }, .55)
        .from('.hero__statement .hero__line-in', { yPercent: 115, duration: .95, stagger: .07 }, .5)
        .from('.hero__topline, .hero__frame', { opacity: 0, duration: 1.2 }, .3)
        .from('.hero__lede, .hero__status, .hero__actions, .hero__scroll', {
          y: 22, opacity: 0, duration: .9, stagger: .07
        }, .85)
        .from('.hero__arch', { opacity: 0, duration: 1.4 }, .2)
        .from('.hero__frame', { scale: .975, duration: 1.6 }, .2);

      gsap.to('.hero__figure', {
        yPercent: 14, scale: 1.08, ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .8 }
      });
      gsap.to('.hero__half--l', {
        x: -38, ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .8 }
      });
      gsap.to('.hero__half--r', {
        x: 38, ease: 'none',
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
    }

    /* heraldic arch draws itself on arrival */
    $$('.hero__arch path').forEach(function (p, i) {
      var len = 0;
      try { len = p.getTotalLength(); } catch (e) { len = 2200; }
      gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, {
        strokeDashoffset: 0, duration: 2.4, delay: .25 + i * .18, ease: 'power2.inOut'
      });
    });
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
        gsap.fromTo(n, { y: -50 }, {
          y: 50, ease: 'none',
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

    mm.add('(min-width: 768px)', function () {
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
        $$('.craft__panel,.artifact', craft).forEach(function (el) {
          el.classList.remove('is-active');
          gsap.set(el, { clearProps: 'transform,opacity,visibility,clipPath' });
        });
        gsap.set(panels[0], { autoAlpha: 1 });
        gsap.set(arts[0], { autoAlpha: 1 });
      };
    });

    /* ─────────────────────────────────── archive: horizontal royal track */
    mm.add('(min-width: 768px)', function () {
      var arch = $('#architecture');
      if (!arch) return;
      var track = $('.archive__track', arch);
      var viewport = $('.archive__viewport', arch);
      if (!track) return;

      arch.classList.add('is-pinned');
      if (viewport) viewport.style.overflow = 'hidden';

      var distance = function () { return Math.max(track.scrollWidth - window.innerWidth, 0); };
      var fill = $('.archive__progress-fill', arch);
      var count = $('.archive__count-now', arch);

      var tween = gsap.to(track, {
        x: function () { return -distance(); },
        ease: 'none',
        scrollTrigger: {
          trigger: arch,
          start: 'top top',
          end: function () { return '+=' + Math.max(distance() * 1.15, 400); },
          pin: true,
          scrub: 1,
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

      return function () {
        arch.classList.remove('is-pinned');
        if (viewport) viewport.style.overflow = '';
        gsap.set(track, { clearProps: 'transform' });
        if (fill) fill.style.transform = 'scaleX(0)';
        gsap.set($$('.pkg', arch), { clearProps: 'all' });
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
  if (fine && !reduce) {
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
      root.classList.add('has-cursor');
      var tx = window.innerWidth / 2, ty = window.innerHeight / 2, rx = tx, ry = ty;
      var shown = false;
      doc.addEventListener('pointermove', function (e) {
        tx = e.clientX; ty = e.clientY;
        if (!shown) {
          shown = true;
          rx = tx; ry = ty;
          cursor.style.opacity = '1';
        }
        dot.style.transform = 'translate(' + tx + 'px,' + ty + 'px) translate(-50%,-50%)';
      });
      doc.addEventListener('pointerleave', function () { cursor.style.opacity = '0'; });
      (function loop() {
        rx += (tx - rx) * .15;
        ry += (ty - ry) * .15;
        ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px) translate(-50%,-50%)';
        requestAnimationFrame(loop);
      })();
      $$('[data-cursor], .pkg, .build, .btn').forEach(function (el) {
        el.addEventListener('pointerenter', function () { cursor.classList.add('is-active'); });
        el.addEventListener('pointerleave', function () { cursor.classList.remove('is-active'); });
      });
    }
  }

  /* ─────────────────────────────────────────────────── dust + veil + next chapter */\n  (function () {\n    if (reduce) return;\n    /* dust canvas */\n    if (fine) {\n      var canvas = doc.createElement('canvas');\n      canvas.className = 'dust';\n      canvas.setAttribute('aria-hidden', 'true');\n      doc.body.insertBefore(canvas, doc.body.firstChild);\n      var ctx = canvas.getContext('2d');\n      var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);\n      var particles = [];\n      var N = 56;\n      function resize() {\n        W = window.innerWidth; H = window.innerHeight;\n        canvas.width = W * dpr; canvas.height = H * dpr;\n        canvas.style.width = W + 'px'; canvas.style.height = H + 'px';\n        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);\n      }\n      function seed() {\n        particles = [];\n        for (var i = 0; i < N; i++) {\n          particles.push({\n            x: Math.random() * W, y: Math.random() * H,\n            r: 0.6 + Math.random() * 1.6,\n            vx: (Math.random() - 0.5) * 0.18,\n            vy: -0.08 - Math.random() * 0.22,\n            a: 0.15 + Math.random() * 0.4,\n            phase: Math.random() * Math.PI * 2\n          });\n        }\n      }\n      resize(); seed();\n      window.addEventListener('resize', function () { resize(); seed(); }, { passive: true });\n      var mx = W / 2, my = H / 2;\n      doc.addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });\n      var t0 = performance.now();\n      (function loop(now) {\n        var dt = Math.min(40, now - t0); t0 = now;\n        ctx.clearRect(0, 0, W, H);\n        for (var i = 0; i < particles.length; i++) {\n          var p = particles[i];\n          p.x += p.vx + (mx - W / 2) * 0.00004;\n          p.y += p.vy;\n          p.phase += 0.012;\n          if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }\n          if (p.x < -10) p.x = W + 10;\n          if (p.x > W + 10) p.x = -10;\n          var alpha = p.a * (0.6 + 0.4 * Math.sin(p.phase));\n          ctx.beginPath();\n          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);\n          ctx.fillStyle = 'rgba(212,175,55,' + alpha.toFixed(3) + ')';\n          ctx.fill();\n        }\n        requestAnimationFrame(loop);\n      })(t0);\n    }\n\n    /* page transition veil */\n    var veil = doc.createElement('div');\n    veil.className = 'veil';\n    doc.body.appendChild(veil);\n    doc.addEventListener('click', function (e) {\n      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;\n      if (!a) return;\n      var href = a.getAttribute('href');\n      if (!href || href.startsWith('http') || href.startsWith('mailto') || href.startsWith('tel') || a.target === '_blank') return;\n      /* same-page anchors: let the scroll handler deal with them */\n      var url = new URL(href, location.href);\n      if (url.pathname === location.pathname) return;\n      if (href.indexOf('.html') === -1 && href.indexOf('.htm') === -1) return;\n      e.preventDefault();\n      veil.classList.add('is-in');\n      setTimeout(function () { window.location.href = href; }, 320);\n    }, true);\n\n    /* next chapter banner */\n    var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();\n    if (page === '' || page === '/') page = 'index.html';\n    var map = {\n      'index.html': { meta: 'अगला अध्याय · Next chapter', title: 'How it works &amp; what it costs to run', hi: 'कैसे काम होता है और खर्च', href: 'how-it-works.html' },\n      'how-it-works.html': { meta: 'अगला अध्याय · Next chapter', title: 'Terms, privacy &amp; who you\\'re dealing with', hi: 'नियम, गोपनीयता और कौन है', href: 'terms.html' },\n      'terms.html': { meta: 'अगला अध्याय · Next chapter', title: 'Sample sites', hi: 'नमूना साइटें', href: 'demos/index.html' },\n      'index.html#': null\n    };\n    /* demos hub lives one level down */\n    if (location.pathname.indexOf('/demos/') !== -1) {\n      map['index.html'] = { meta: 'अगला अध्याय · Next chapter', title: 'Get in touch', hi: 'संपर्क करें', href: '../index.html#epilogue' };\n    }\n    var nc = map[page];\n    if (nc) {\n      var banner = doc.createElement('a');\n      banner.className = 'next-chapter';\n      banner.href = nc.href;\n      banner.innerHTML = '<div class=\"wrap\"><div><p class=\"meta\">' + nc.meta + '</p><p class=\"nc-title\">' + nc.title + ' <em>' + nc.hi + '</em></p></div><span class=\"nc-go\">Open the chapter</span></div>';\n      var footer = doc.querySelector('footer.footer');\n      if (footer && footer.parentNode) footer.parentNode.insertBefore(banner, footer);\n    }\n  })();\n\n  /* ─────────────────────────────────────────────────── init + refresh */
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
})();
