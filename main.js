(function () {
  "use strict";

  var data = window.__BRAND__ || {};
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fineHover = matchMedia("(hover: hover) and (pointer: fine)").matches;

  function safe(fn, name) {
    try { fn(); } catch (e) { console.warn("[" + name + "]", e); }
  }

  /* ── Splash ── */
  function initSplash() {
    var splash = document.querySelector("[data-splash]");
    if (!splash) return;
    var hide = function () { splash.classList.add("is-out"); };
    if (document.readyState === "complete") setTimeout(hide, 600);
    else window.addEventListener("load", function () { setTimeout(hide, 400); });
    setTimeout(hide, 4000);
  }

  /* ── Nav scroll ── */
  function initNav() {
    var nav = document.querySelector(".nav");
    if (!nav) return;
    var on = function () {
      if (scrollY > 80) nav.classList.add("is-scrolled");
      else nav.classList.remove("is-scrolled");
    };
    on();
    window.addEventListener("scroll", on, { passive: true });

    var hamburger = document.querySelector("[data-hamburger]");
    var mobileMenu = document.querySelector("[data-mobile-menu]");
    if (hamburger && mobileMenu) {
      hamburger.addEventListener("click", function () {
        var isOpen = mobileMenu.getAttribute("aria-hidden") === "false";
        mobileMenu.setAttribute("aria-hidden", isOpen ? "true" : "false");
        hamburger.classList.toggle("is-active", !isOpen);
        hamburger.setAttribute("aria-expanded", !isOpen);
        document.body.style.overflow = isOpen ? "" : "hidden";
      });
      mobileMenu.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", function () {
          mobileMenu.setAttribute("aria-hidden", "true");
          hamburger.classList.remove("is-active");
          hamburger.setAttribute("aria-expanded", "false");
          document.body.style.overflow = "";
        });
      });
    }
  }

  /* ── Smooth anchors ── */
  function initSmoothAnchors() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      var navOffset = 80;
      window.scrollTo({
        top: el.getBoundingClientRect().top + scrollY - navOffset,
        behavior: reduced ? "auto" : "smooth"
      });
    });
  }

  /* ── Scroll reveals ── */
  function initReveals() {
    var els = document.querySelectorAll("[data-reveal]");
    if (!els.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-revealed");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -2% 0px" });
    els.forEach(function (el) { io.observe(el); });

    setTimeout(function () {
      document.querySelectorAll("[data-reveal]:not(.is-revealed)").forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight) {
          el.classList.add("is-revealed");
        }
      });
    }, 6000);
  }

  /* ── Staggered reveals ── */
  function initStaggeredReveals() {
    var groups = [
      ".services-grid .service-card",
      ".tech-grid .tech-card",
      ".testimonials-grid .testimonial-card",
      ".trust-grid .trust-item",
      ".exp-grid .exp-card",
      ".team-grid .team-card",
      ".treatments-grid .treatment-item"
    ];
    groups.forEach(function (selector) {
      var cards = document.querySelectorAll(selector);
      cards.forEach(function (card, i) {
        card.style.transitionDelay = (i * 0.1) + "s";
      });
    });
  }

  /* ── Count up ── */
  function initCountUp() {
    document.querySelectorAll("[data-count-to]").forEach(function (el) {
      var target = parseFloat(el.dataset.countTo);
      var decimals = (el.dataset.countTo.split(".")[1] || "").length;
      var counted = false;
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting && !counted) {
            counted = true;
            if (window.gsap) {
              var obj = { v: 0 };
              gsap.to(obj, {
                v: target, duration: 1.6, ease: "power2.out",
                onUpdate: function () { el.textContent = obj.v.toFixed(decimals); }
              });
            } else {
              el.textContent = target.toFixed(decimals);
            }
            io.unobserve(e.target);
          }
        });
      }, { threshold: 0.5 });
      io.observe(el);
    });
  }

  /* ── Magnetic buttons ── */
  function initMagnetic() {
    if (!fineHover) return;
    document.querySelectorAll("[data-magnetic]").forEach(function (el) {
      var strength = parseFloat(el.dataset.magneticStrength || "0.3");
      var inner = document.createElement("span");
      inner.className = "magnetic-inner";
      while (el.firstChild) inner.appendChild(el.firstChild);
      el.appendChild(inner);
      el.classList.add("has-magnetic");
      var tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        tx = ((e.clientX - r.left) - r.width / 2) * strength;
        ty = ((e.clientY - r.top) - r.height / 2) * strength;
        if (!raf) raf = requestAnimationFrame(loop);
      });
      el.addEventListener("mouseleave", function () {
        tx = 0; ty = 0;
        if (!raf) raf = requestAnimationFrame(loop);
      });
      function loop() {
        cx += (tx - cx) * 0.2;
        cy += (ty - cy) * 0.2;
        inner.style.transform = "translate3d(" + cx + "px, " + cy + "px, 0)";
        raf = (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) ? requestAnimationFrame(loop) : null;
      }
    });
  }

  /* ── Tilt on glass cards ── */
  function initTilt() {
    if (!fineHover) return;
    document.querySelectorAll(".service-card, .tech-card").forEach(function (card) {
      var MAX = 5;
      var tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        tx = -py * MAX;
        ty = px * MAX;
        if (!raf) raf = requestAnimationFrame(loop);
      });
      card.addEventListener("mouseleave", function () {
        tx = 0; ty = 0;
        if (!raf) raf = requestAnimationFrame(loop);
      });
      function loop() {
        cx += (tx - cx) * 0.15;
        cy += (ty - cy) * 0.15;
        card.style.transform = "perspective(900px) rotateX(" + cx.toFixed(2) + "deg) rotateY(" + cy.toFixed(2) + "deg) translateY(-4px)";
        raf = (Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05) ? requestAnimationFrame(loop) : null;
      }
    });
  }

  /* ── Hero parallax ── */
  function initHeroParallax() {
    if (!window.gsap || !window.ScrollTrigger) return;
    var heroContent = document.querySelector(".hero-content");
    var heroMesh = document.querySelector(".hero-mesh");
    if (heroContent) {
      gsap.to(heroContent, {
        yPercent: -40, opacity: 0, ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
      });
    }
    if (heroMesh) {
      gsap.to(heroMesh, {
        yPercent: 20, ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
      });
    }
  }

  /* ── FAQ accordion (smooth toggle) ── */
  function initFaq() {
    document.querySelectorAll(".faq-item").forEach(function (item) {
      var summary = item.querySelector("summary");
      if (!summary) return;
      summary.addEventListener("click", function (e) {
        e.preventDefault();
        if (item.open) {
          item.open = false;
        } else {
          item.parentElement.querySelectorAll("details[open]").forEach(function (d) {
            if (d !== item) d.open = false;
          });
          item.open = true;
        }
      });
    });
  }

  /* ── GSAP section reveals ── */
  function initGsapReveals() {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    document.querySelectorAll(".section-header").forEach(function (header) {
      var title = header.querySelector(".section-title");
      var kicker = header.querySelector(".section-kicker");
      var sub = header.querySelector(".section-sub");
      var tl = gsap.timeline({
        scrollTrigger: { trigger: header, start: "top 85%", once: true }
      });
      if (kicker) tl.from(kicker, { y: 20, opacity: 0, duration: 0.6, ease: "expo.out" }, 0);
      if (title) tl.from(title, { y: 30, opacity: 0, duration: 0.8, ease: "expo.out" }, 0.1);
      if (sub) tl.from(sub, { y: 20, opacity: 0, duration: 0.7, ease: "expo.out" }, 0.25);
    });
  }

  /* ── Boot ── */
  function boot() {
    safe(initSplash, "initSplash");
    safe(initNav, "initNav");
    safe(initSmoothAnchors, "initSmoothAnchors");
    safe(initReveals, "initReveals");
    safe(initStaggeredReveals, "initStaggeredReveals");
    safe(initCountUp, "initCountUp");
    safe(initMagnetic, "initMagnetic");
    safe(initTilt, "initTilt");
    safe(initFaq, "initFaq");

    if (window.gsap && window.ScrollTrigger) {
      try { gsap.registerPlugin(ScrollTrigger); } catch (_) {}
      safe(initHeroParallax, "initHeroParallax");
      safe(initGsapReveals, "initGsapReveals");
    }

    document.documentElement.classList.add("is-ready");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
