/* DSD Paintings: site behaviour (no dependencies) */
(function () {
  "use strict";

  var doc = document.documentElement;
  doc.classList.add("js");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasIO = "IntersectionObserver" in window;

  document.addEventListener("DOMContentLoaded", function () {
    header();
    mobileMenu();
    reveal();
    backgroundVideos();
    lazyVideos();
    lazyIframes();
    youtube();
    carousel();
    toTop();
    activeNav();
  });

  /* ---------- header: solid on scroll, hides while scrolling down ---------- */
  function header() {
    var el = document.querySelector("[data-header]");
    if (!el) return;
    var last = window.scrollY;
    var ticking = false;
    function update() {
      var y = window.scrollY;
      el.classList.toggle("is-scrolled", y > 40);
      var menuOpen = document.body.classList.contains("menu-open");
      el.classList.toggle("is-hidden", !menuOpen && y > 600 && y > last + 4);
      if (y < last - 4 || y < 600) el.classList.remove("is-hidden");
      last = y;
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* ---------- mobile menu ---------- */
  function mobileMenu() {
    var btn = document.querySelector("[data-menu-toggle]");
    var menu = document.querySelector("[data-mobile-menu]");
    if (!btn || !menu) return;
    var main = document.getElementById("main");
    var label = btn.querySelector(".sr-only");

    function set(open) {
      btn.setAttribute("aria-expanded", String(open));
      if (label) label.textContent = open ? "Close menu" : "Open menu";
      document.body.classList.toggle("menu-open", open);
      if (open) {
        menu.hidden = false;
        requestAnimationFrame(function () { menu.classList.add("is-open"); });
        if (main) main.inert = true;
        var first = menu.querySelector("a");
        if (first) first.focus({ preventScroll: true });
      } else {
        menu.classList.remove("is-open");
        if (main) main.inert = false;
        setTimeout(function () { if (!menu.classList.contains("is-open")) menu.hidden = true; }, 300);
      }
    }
    btn.addEventListener("click", function () { set(btn.getAttribute("aria-expanded") !== "true"); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) set(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") { set(false); btn.focus(); }
    });
    window.matchMedia("(min-width: 1101px)").addEventListener("change", function (m) { if (m.matches) set(false); });
  }

  /* ---------- reveal on scroll ---------- */
  function reveal() {
    var items = document.querySelectorAll(".reveal");
    if (!hasIO || reduceMotion) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-in"); io.unobserve(entry.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- hero background video: respect reduced motion, pause off-screen ---------- */
  function backgroundVideos() {
    document.querySelectorAll("[data-bg-video]").forEach(function (v) {
      if (reduceMotion) { v.removeAttribute("autoplay"); v.pause(); return; }
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
      pauseOffscreen(v);
    });
  }

  /* ---------- muted loop videos that only download when near the viewport ---------- */
  function lazyVideos() {
    var vids = document.querySelectorAll("video[data-lazy-video]");
    function load(v) {
      v.querySelectorAll("source[data-src]").forEach(function (s) { s.src = s.dataset.src; s.removeAttribute("data-src"); });
      v.load();
      if (!reduceMotion) {
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
        pauseOffscreen(v);
      } else {
        v.controls = true;
      }
    }
    if (!hasIO) { vids.forEach(load); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { load(entry.target); io.unobserve(entry.target); }
      });
    }, { rootMargin: "300px 0px" });
    vids.forEach(function (v) { io.observe(v); });
  }

  function pauseOffscreen(v) {
    if (!hasIO) return;
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }).observe(v);
  }

  /* ---------- iframes (map) load when near the viewport ---------- */
  function lazyIframes() {
    var frames = document.querySelectorAll("iframe[data-src]");
    function load(f) { f.src = f.dataset.src; f.removeAttribute("data-src"); }
    if (!hasIO) { frames.forEach(load); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { load(entry.target); io.unobserve(entry.target); }
      });
    }, { rootMargin: "400px 0px" });
    frames.forEach(function (f) { io.observe(f); });
  }

  /* ---------- YouTube: lightweight click-to-play ---------- */
  function youtube() {
    document.querySelectorAll("[data-yt]").forEach(function (box) {
      var btn = box.querySelector(".yt-play");
      if (!btn) return;
      btn.addEventListener("click", function () {
        var id = box.getAttribute("data-yt");
        var title = (btn.getAttribute("aria-label") || "Video").replace(/^Play video:\s*/, "");
        var iframe = document.createElement("iframe");
        iframe.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0&modestbranding=1";
        iframe.title = title;
        iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
        iframe.allowFullscreen = true;
        box.innerHTML = "";
        box.appendChild(iframe);
        iframe.focus();
      });
    });
  }

  /* ---------- gallery carousel ---------- */
  function carousel() {
    var track = document.querySelector("[data-carousel]");
    if (!track) return;
    var prev = document.querySelector("[data-carousel-prev]");
    var next = document.querySelector("[data-carousel-next]");
    function step() {
      var item = track.querySelector("li");
      var gap = parseFloat(getComputedStyle(track).columnGap) || 16;
      return item ? item.getBoundingClientRect().width + gap : track.clientWidth * 0.8;
    }
    function go(dir) {
      track.scrollBy({ left: dir * step(), behavior: reduceMotion ? "auto" : "smooth" });
    }
    function update() {
      var max = track.scrollWidth - track.clientWidth - 2;
      if (prev) prev.disabled = track.scrollLeft <= 2;
      if (next) next.disabled = track.scrollLeft >= max;
    }
    if (prev) prev.addEventListener("click", function () { go(-1); });
    if (next) next.addEventListener("click", function () { go(1); });
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    });
    track.addEventListener("scroll", function () { requestAnimationFrame(update); }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ---------- back to top ---------- */
  function toTop() {
    var btn = document.querySelector("[data-to-top]");
    if (!btn) return;
    function update() { btn.classList.toggle("is-visible", window.scrollY > 900); }
    window.addEventListener("scroll", update, { passive: true });
    update();
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ---------- highlight the home-page section in view ---------- */
  function activeNav() {
    if (!hasIO || location.pathname !== "/") return;
    var links = {};
    document.querySelectorAll('.nav-list a[href^="/#"]').forEach(function (a) { links[a.hash.slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = links[entry.target.id];
        if (!link) return;
        if (entry.isIntersecting) {
          Object.keys(links).forEach(function (k) { links[k].classList.remove("is-active"); });
          link.classList.add("is-active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }
})();
