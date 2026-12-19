/* Portfolio interactions — GSAP + ScrollTrigger + Lenis (all vendored locally).
   Progressive enhancement: with JS off or prefers-reduced-motion, the page is a plain, fully readable document. */
(function () {
  "use strict";
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // footer year
  var yr = $("#yr"); if (yr) yr.textContent = new Date().getFullYear();

  // mobile menu (works without GSAP)
  var toggle = $(".nav-toggle"), links = $("#nav-links");
  if (toggle) {
    var setMenu = function (open) { toggle.setAttribute("aria-expanded", open); links.classList.toggle("is-open", open); };
    toggle.addEventListener("click", function () { setMenu(toggle.getAttribute("aria-expanded") !== "true"); });
    links.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  }

  if (!root.classList.contains("js")) return;               // reduced motion → static page
  if (!window.gsap || !window.ScrollTrigger) { root.classList.remove("js"); return; }

  gsap.registerPlugin(ScrollTrigger);
  var fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ───────── smooth scroll (Lenis) wired into ScrollTrigger ───────── */
  var lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.95 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = a.getAttribute("href"); if (id.length < 2) return;
        var el = $(id); if (!el) return;
        e.preventDefault();
        lenis.scrollTo(id === "#home" ? 0 : el, { offset: id === "#experience" ? 0 : -8, duration: 1.6, easing: function (t) { return 1 - Math.pow(1 - t, 4); } });
      });
    });
  }

  /* ───────── scroll progress + nav hide/show + active link ───────── */
  gsap.to(".progress", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.2 } });
  var nav = $("#nav");
  ScrollTrigger.create({
    start: 0, end: "max",
    onUpdate: function (s) {
      nav.classList.toggle("is-hidden", s.direction === 1 && s.scroll() > 600 && !(toggle && toggle.getAttribute("aria-expanded") === "true"));
    }
  });

  /* ───────── helpers ───────── */
  // split text nodes into word spans (keeps nested <strong>)
  function splitWords(el) {
    var out = [];
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            var s = document.createElement("span"); s.className = "w"; s.textContent = part; frag.appendChild(s); out.push(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    })(el);
    return out;
  }

  /* ───────── hero ───────── */
  var intro = gsap.timeline({ defaults: { ease: "power4.out" }, delay: 0.1 });
  intro
    .from(".nav", { yPercent: -160, opacity: 0, duration: 0.9 }, 0)
    .from(".kicker", { y: 16, opacity: 0, duration: 0.8 }, 0.1)
    .from(".h1 .line > span", { yPercent: 115, duration: 1.2, stagger: 0.1 }, 0.15)
    .from(".h1 .role", { y: 24, opacity: 0, duration: 0.9 }, 0.7)
    .to(".hero .rv", { opacity: 1, y: 0, duration: 1, stagger: 0.12 }, 0.8)
    .from(".portrait-disc", { scale: 0.6, opacity: 0, duration: 1.3, transformOrigin: "50% 100%" }, 0.35)
    .from(".portrait img", { yPercent: 12, opacity: 0, duration: 1.3 }, 0.55)
    .from(".chip", { scale: 0.6, opacity: 0, duration: 0.8, stagger: 0.1, ease: "back.out(1.6)" }, 1.0);

  // hero scroll parallax (scrubbed)
  var heroTl = gsap.timeline({ scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  heroTl
    .to(".hero-ghost", { xPercent: -18, ease: "none" }, 0)
    .to(".hero-glow", { y: 220, ease: "none" }, 0)
    .to(".hero-copy", { yPercent: -14, opacity: 0.2, ease: "none" }, 0)
    .to(".portrait", { yPercent: -12, ease: "none" }, 0)
    .to(".hero-foot", { yPercent: -30, ease: "none" }, 0);
  $$(".chip").forEach(function (c) {
    gsap.to(c, { yPercent: -60 * parseFloat(c.dataset.depth), ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  });
  // moving grid floor
  var floorGrid = $(".floor-grid");
  if (floorGrid) ScrollTrigger.create({ start: 0, end: "max", onUpdate: function (s) { gsap.set(floorGrid, { y: (s.scroll() * 0.28) % 64 }); } });

  // mouse parallax on hero chips + portrait
  if (fine) {
    var hero = $(".hero");
    var chips = $$(".chip").map(function (c) {
      return { x: gsap.quickTo(c, "x", { duration: 0.8, ease: "power3.out" }), y: gsap.quickTo(c, "y", { duration: 0.8, ease: "power3.out" }), d: parseFloat(c.dataset.depth) };
    });
    var img = $(".portrait img");
    var ix = gsap.quickTo(img, "x", { duration: 1, ease: "power3.out" });
    hero.addEventListener("pointermove", function (e) {
      var nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      chips.forEach(function (c) { c.x(nx * 60 * c.d); c.y(ny * 60 * c.d); });
      ix(nx * -14);
    });
  }

  // counters
  $$("[data-count]").forEach(function (el) {
    var target = +el.dataset.count, o = { v: 0 };
    ScrollTrigger.create({ trigger: el, start: "top 95%", once: true, onEnter: function () {
      gsap.to(o, { v: target, duration: 1.6, ease: "power2.out", onUpdate: function () { el.textContent = Math.round(o.v); } });
    } });
  });

  /* ───────── marquee with scroll velocity ───────── */
  var mq = $(".marquee-track");
  if (mq) {
    var set = mq.firstElementChild;
    for (var k = 0; k < 3; k++) mq.appendChild(set.cloneNode(true));
    var dir = -1, speed = 1, x = 0, setW = 0;
    var measure = function () { setW = set.getBoundingClientRect().width; };
    measure(); addEventListener("resize", measure);
    var wrapX = gsap.utils.wrap(-setW, 0);
    gsap.ticker.add(function () {
      var v = lenis ? lenis.velocity : 0;
      speed += (1 + Math.min(Math.abs(v) * 0.35, 9) - speed) * 0.08;
      if (v) dir = v > 0 ? -1 : 1;
      x += dir * speed * 1.1;
      if (x <= -setW) x += setW; else if (x > 0) x -= setW;
      gsap.set(mq, { x: x, skewX: gsap.utils.clamp(-8, 8, -v * 0.6) });
    });
  }

  /* ───────── statement: scrubbed word reveal ───────── */
  $$("[data-words]").forEach(function (p) {
    var words = splitWords(p);
    gsap.fromTo(words, { opacity: 0.13 }, { opacity: 1, ease: "none", stagger: 0.12, scrollTrigger: { trigger: p, start: "top 82%", end: "bottom 52%", scrub: 0.6 } });
  });

  /* ───────── generic reveals ───────── */
  ScrollTrigger.batch(".rv:not(.hero .rv)", {
    start: "top 90%", once: true,
    onEnter: function (els) { gsap.to(els, { opacity: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.09, overwrite: true }); }
  });

  /* ───────── experience: pinned horizontal scroll (desktop) ───────── */
  var mm = gsap.matchMedia();
  mm.add("(min-width: 900px)", function () {
    var pin = $(".xp-pin"), track = $(".xp-track"), bar = $(".xp-bar i");
    if (!pin || !track) return;
    var dist = function () { return Math.max(0, track.scrollWidth - innerWidth + parseFloat(getComputedStyle(track).paddingLeft)); };
    var tween = gsap.to(track, { x: function () { return -dist(); }, ease: "none" });
    ScrollTrigger.create({
      animation: tween, trigger: pin, start: "top top", end: function () { return "+=" + dist(); },
      pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
      onUpdate: function (s) { gsap.set(bar, { scaleX: s.progress }); }
    });
    // panel numerals drift against the scroll for depth
    $$(".panel .yr").forEach(function (y) {
      gsap.fromTo(y, { x: 60 }, { x: -60, ease: "none", scrollTrigger: { trigger: y.parentElement, containerAnimation: tween, start: "left right", end: "right left", scrub: true } });
    });
    $$(".panel h3, .panel .org", track).forEach(function (el) {
      gsap.from(el, { opacity: 0.2, x: 40, ease: "none", scrollTrigger: { trigger: el.parentElement, containerAnimation: tween, start: "left 92%", end: "left 55%", scrub: true } });
    });
  });
  mm.add("(max-width: 899px)", function () {
    $$(".panel").forEach(function (p) {
      gsap.from(p, { y: 50, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: p, start: "top 90%", once: true } });
    });
  });

  /* ───────── stack: spotlight + tilt ───────── */
  if (fine) {
    $$("[data-tilt]").forEach(function (c) {
      var rx = gsap.quickTo(c, "rotationX", { duration: 0.5, ease: "power3.out" });
      var ry = gsap.quickTo(c, "rotationY", { duration: 0.5, ease: "power3.out" });
      gsap.set(c, { transformPerspective: 900 });
      c.addEventListener("pointermove", function (e) {
        var r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        c.style.setProperty("--mx", px * 100 + "%"); c.style.setProperty("--my", py * 100 + "%");
        ry((px - 0.5) * 5); rx((0.5 - py) * 5);
      });
      c.addEventListener("pointerleave", function () { rx(0); ry(0); });
    });
  }

  /* ───────── work: parallax screenshots + stacking cards ───────── */
  $$(".wc").forEach(function (card, i, all) {
    var img = $("img", card);
    gsap.fromTo(img, { yPercent: -4 }, { yPercent: 4, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true } });
    gsap.from($("figure", card), { clipPath: "inset(14% 8% 14% 8% round 1rem)", duration: 1.2, ease: "power4.out", scrollTrigger: { trigger: card, start: "top 80%", once: true } });
  });
  mm.add("(min-width: 900px)", function () {
    var cards = $$(".wc");
    cards.forEach(function (card, i) {
      var next = cards[i + 1]; if (!next) return;
      gsap.to($(".wc-in", card), {
        scale: 0.93, filter: "brightness(0.6)", ease: "none", transformOrigin: "50% 0",
        scrollTrigger: { trigger: next, start: "top 85%", end: "top 14%", scrub: true }
      });
    });
  });

  /* ───────── process: line draw + step activation ───────── */
  gsap.to(".steps-fill", { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".steps", start: "top 60%", end: "bottom 60%", scrub: true } });
  $$(".step").forEach(function (s) {
    ScrollTrigger.create({ trigger: s, start: "top 62%", onEnter: function () { s.classList.add("is-on"); }, onLeaveBack: function () { s.classList.remove("is-on"); } });
  });

  /* ───────── contact: giant text drift ───────── */
  gsap.fromTo(".giant", { xPercent: 8 }, { xPercent: -14, ease: "none", scrollTrigger: { trigger: ".contact", start: "top bottom", end: "bottom bottom", scrub: true } });

  /* ───────── magnetic buttons + cursor ───────── */
  if (fine) {
    $$(".magnetic").forEach(function (b) {
      var qx = gsap.quickTo(b, "x", { duration: 0.5, ease: "power3.out" }), qy = gsap.quickTo(b, "y", { duration: 0.5, ease: "power3.out" });
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        qx((e.clientX - (r.left + r.width / 2)) * 0.28); qy((e.clientY - (r.top + r.height / 2)) * 0.4);
      });
      b.addEventListener("pointerleave", function () { qx(0); qy(0); });
    });
    var cur = $(".cursor"), cx = gsap.quickTo(cur, "x", { duration: 0.35, ease: "power3.out" }), cy = gsap.quickTo(cur, "y", { duration: 0.35, ease: "power3.out" });
    addEventListener("pointermove", function (e) { cur.classList.add("is-on"); cx(e.clientX); cy(e.clientY); }, { passive: true });
    document.addEventListener("pointerleave", function () { cur.classList.remove("is-on"); });
    $$("a, button, [data-tilt]").forEach(function (el) {
      el.addEventListener("pointerenter", function () { cur.classList.toggle("is-hot", !el.hasAttribute("data-tilt")); });
      el.addEventListener("pointerleave", function () { cur.classList.remove("is-hot"); });
    });
  }

  $$("#nav-links a").forEach(function (a) {
    var sec = $(a.getAttribute("href")); if (!sec) return;
    ScrollTrigger.create({ trigger: sec, start: "top 55%", end: "bottom 55%", onToggle: function (s) { a.classList.toggle("is-active", s.isActive); } });
  });

  // refresh once fonts/images settle so pins measure correctly
  addEventListener("load", function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
