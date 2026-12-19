/* Portfolio interactions — GSAP + ScrollTrigger + Lenis (vendored locally).
   Progressive enhancement: with JS off or prefers-reduced-motion the page is a plain, fully readable document. */
(function () {
  "use strict";
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var yr = $("#yr"); if (yr) yr.textContent = new Date().getFullYear();

  var toggle = $(".nav-toggle"), links = $("#nav-links");
  if (toggle) {
    var setMenu = function (open) { toggle.setAttribute("aria-expanded", open); links.classList.toggle("is-open", open); };
    toggle.addEventListener("click", function () { setMenu(toggle.getAttribute("aria-expanded") !== "true"); });
    links.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  }

  if (!root.classList.contains("js")) return;
  if (!window.gsap || !window.ScrollTrigger) { root.classList.remove("js"); return; }
  gsap.registerPlugin(ScrollTrigger);

  // smooth scroll
  var lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = a.getAttribute("href"); if (id.length < 2) return;
        var el = $(id); if (!el) return;
        e.preventDefault();
        lenis.scrollTo(id === "#home" ? 0 : el, { offset: -64, duration: 1.3, easing: function (t) { return 1 - Math.pow(1 - t, 4); } });
      });
    });
  }

  // progress bar + active nav link
  gsap.to(".progress", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.2 } });
  $$("#nav-links a").forEach(function (a) {
    var sec = $(a.getAttribute("href")); if (!sec) return;
    ScrollTrigger.create({ trigger: sec, start: "top 40%", end: "bottom 40%", onToggle: function (s) { a.classList.toggle("is-active", s.isActive); } });
  });

  // hero intro
  gsap.to(".hero .rv", { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.09, delay: 0.1 });
  gsap.fromTo(".portrait img", { yPercent: 6 }, { yPercent: -2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  // counters
  $$("[data-count]").forEach(function (el) {
    var target = +el.dataset.count, o = { v: 0 };
    ScrollTrigger.create({ trigger: el, start: "top 95%", once: true, onEnter: function () {
      gsap.to(o, { v: target, duration: 1.4, ease: "power2.out", onUpdate: function () { el.textContent = Math.round(o.v); } });
    } });
  });

  // reveal on scroll
  ScrollTrigger.batch(".rv:not(.hero .rv)", {
    start: "top 92%", once: true,
    onEnter: function (els) { gsap.to(els, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.07, overwrite: true }); }
  });

  addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
