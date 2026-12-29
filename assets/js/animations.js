/* ==========================================================================
   animations.js — DigitalStone AI
   GSAP core + ScrollTrigger only. No Club plugins required.
   Pages are real URLs: each page boots its own entrance + scroll animations.
   ========================================================================== */

const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* --------------------------------------------------------------------------
   Utility — scoped ScrollTrigger fade-up
   -------------------------------------------------------------------------- */

function stFadeUp(els, triggerEl, overrides = {}) {
  if (!els) return;
  const targets = typeof els === "string" ? document.querySelectorAll(els) : els;
  if (!targets || (targets.length !== undefined && !targets.length)) return;
  gsap.from(targets, {
    autoAlpha: 0,
    y: 28,
    duration: 0.65,
    ease: "power2.out",
    scrollTrigger: {
      trigger: triggerEl || (targets[0] || targets),
      start: "top 85%",
      once: true,
    },
    ...overrides,
  });
}

/* --------------------------------------------------------------------------
   Nav entrance
   -------------------------------------------------------------------------- */

function animateNavEntrance() {
  if (prefersReduced) {
    gsap.set("#main-nav", { opacity: 1, y: 0 });
    return;
  }
  gsap.to("#main-nav", {
    opacity: 1, y: 0, duration: 0.65, ease: "power2.out", delay: 0.1,
  });
}

/* --------------------------------------------------------------------------
   Hero entrance — staggered fade-in sequence on home page load
   -------------------------------------------------------------------------- */

function animateHeroEntrance() {
  const heroSection = document.querySelector(".hero-section");
  if (!heroSection) return;

  if (prefersReduced) {
    gsap.set([".hero-eyebrow", ".hero-h1", ".hero-sub", ".hero-ctas .pill-btn", ".logo-item"], { autoAlpha: 1, y: 0, scale: 1 });
    return;
  }

  gsap.set(".hero-eyebrow",        { autoAlpha: 0, y: 18 });
  gsap.set(".hero-h1",             { autoAlpha: 0, y: 44 });
  gsap.set(".hero-sub",            { autoAlpha: 0, y: 22 });
  gsap.set(".hero-ctas .pill-btn", { autoAlpha: 0, y: 16 });
  gsap.set(".office-preview",      { autoAlpha: 0, y: 22 });
  gsap.set(".logo-item",           { autoAlpha: 0 });

  gsap.timeline({ defaults: { ease: "power2.out" } })
    .to(".hero-eyebrow",        { autoAlpha: 1, y: 0, duration: 0.45 }, 0.38)
    .to(".hero-h1",             { autoAlpha: 1, y: 0, duration: 0.6 }, 0.5)
    .to(".hero-sub",            { autoAlpha: 1, y: 0, duration: 0.5 }, 0.84)
    .to(".hero-ctas .pill-btn", { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.09 }, 0.94)
    .to(".office-preview",      { autoAlpha: 1, y: 0, duration: 0.5 }, 1.0)
    .to(".logo-item",           { autoAlpha: 1, duration: 0.35, stagger: { each: 0.038, from: "start" } }, 1.04);

  gsap.to(".hero-glow", {
    scale: 1.12, opacity: 0.75, duration: 4.5, yoyo: true, repeat: -1, ease: "sine.inOut",
  });
}

/* --------------------------------------------------------------------------
   Page hero entrance — fade-in for Services, Cases, Studio, Contact, etc.
   -------------------------------------------------------------------------- */

function animatePageHero() {
  if (prefersReduced) return;
  const kicker = document.querySelector(".page-hero .kicker");
  const h1     = document.querySelector(".page-hero .page-h1");
  const sub    = document.querySelector(".page-hero .page-sub");
  const els    = [kicker, h1, sub].filter(Boolean);
  if (!els.length) return;

  gsap.set(els, { autoAlpha: 0, y: 24 });

  gsap.timeline({ defaults: { ease: "power2.out" } })
    .to(kicker, { autoAlpha: 1, y: 0, duration: 0.4 }, 0.1)
    .to(h1,     { autoAlpha: 1, y: 0, duration: 0.55 }, 0.22)
    .to(sub,    { autoAlpha: 1, y: 0, duration: 0.5 }, 0.55);
}

/* --------------------------------------------------------------------------
   Home — scroll animations
   -------------------------------------------------------------------------- */

function initHomeScrollAnimations() {
  const page = document.querySelector('[data-page="home"]');
  if (!page) return;

  gsap.from(page.querySelector(".about-h2"), {
    autoAlpha: 0, y: 30, duration: 0.65,
    scrollTrigger: { trigger: "#about", start: "top 78%", once: true },
  });
  gsap.from(page.querySelector(".about-cta"), {
    autoAlpha: 0, y: 18, duration: 0.5,
    scrollTrigger: { trigger: "#about", start: "top 75%", once: true }, delay: 0.25,
  });

  gsap.from(page.querySelector(".stats-h2"), {
    autoAlpha: 0, y: 32, duration: 0.65,
    scrollTrigger: { trigger: "#stats", start: "top 80%", once: true },
  });

  /* Stats count-up — supports data-prefix, data-suffix, data-decimals */
  page.querySelectorAll(".stat-number").forEach((el) => {
    const target   = parseFloat(el.dataset.target);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const prefix   = el.dataset.prefix || "";
    const suffix   = el.dataset.suffix || "";
    const fmt      = (v) => prefix + v.toFixed(decimals) + suffix;
    const obj      = { val: 0 };
    gsap.to(obj, {
      val: target, duration: 1.8, ease: "power2.out", immediateRender: false,
      scrollTrigger: { trigger: el, start: "top 82%", once: true },
      onStart()    { el.textContent = fmt(0); },
      onUpdate()   { el.textContent = fmt(obj.val); },
      onComplete() { el.textContent = fmt(target); },
    });
  });

  stFadeUp(page.querySelectorAll(".stat-item"), "#stats", { stagger: 0.1, y: 20, delay: 0.1 });

  gsap.from(page.querySelector(".approach-h2"), {
    autoAlpha: 0, y: 28, duration: 0.65,
    scrollTrigger: { trigger: "#approach", start: "top 82%", once: true },
  });
  stFadeUp(page.querySelectorAll(".project-card"), "#approach", { stagger: 0.1, y: 40, scale: 0.97, duration: 0.65, delay: 0.1 });
  stFadeUp(page.querySelectorAll(".value-item"), page.querySelector(".value-row"), { stagger: 0.08, y: 18 });

  gsap.from(page.querySelector(".deployments-h2"), {
    autoAlpha: 0, y: 28, duration: 0.6,
    scrollTrigger: { trigger: "#deployments", start: "top 82%", once: true },
  });
  stFadeUp(page.querySelectorAll(".faq-item"), page.querySelector(".faq-stack"), { stagger: 0.07, y: 20 });
  gsap.from(page.querySelector(".campaign-table"), {
    autoAlpha: 0, y: 28, duration: 0.7,
    scrollTrigger: { trigger: page.querySelector(".campaign-table"), start: "top 85%", once: true }, delay: 0.15,
  });
  page.querySelectorAll(".campaign-row").forEach((row, i) => {
    gsap.from(row, {
      autoAlpha: 0, x: 20, duration: 0.4, delay: i * 0.07,
      scrollTrigger: { trigger: page.querySelector(".campaign-table"), start: "top 82%", once: true },
    });
  });

  gsap.from(page.querySelector(".partner-panel"), {
    autoAlpha: 0, scale: 0.97, y: 24, duration: 0.75, ease: "power2.out",
    scrollTrigger: { trigger: "#partner", start: "top 82%", once: true },
  });

  gsap.from(page.querySelector(".closing-h2"), {
    autoAlpha: 0, y: 28, duration: 0.65,
    scrollTrigger: { trigger: "#closing", start: "top 82%", once: true },
  });
  gsap.from(page.querySelector(".closing-body"), {
    autoAlpha: 0, y: 22, duration: 0.6,
    scrollTrigger: { trigger: "#closing", start: "top 80%", once: true }, delay: 0.18,
  });
}

/* --------------------------------------------------------------------------
   Services — scroll animations
   -------------------------------------------------------------------------- */

function initServicesScrollAnimations() {
  const page = document.querySelector('[data-page="services"]');
  if (!page) return;

  stFadeUp(page.querySelectorAll(".service-card"), "#services-grid", { stagger: 0.09, y: 32, scale: 0.98 });

  gsap.from(page.querySelector(".process-h2"), {
    autoAlpha: 0, y: 28, duration: 0.65,
    scrollTrigger: { trigger: "#process", start: "top 82%", once: true },
  });
  page.querySelectorAll(".process-row").forEach((row, i) => {
    gsap.from(row, {
      autoAlpha: 0, x: -28, duration: 0.55, ease: "power2.out", delay: i * 0.09,
      scrollTrigger: { trigger: page.querySelector(".process-list"), start: "top 82%", once: true },
    });
  });

  gsap.from(page.querySelector(".skills-h2"), {
    autoAlpha: 0, y: 28, duration: 0.65,
    scrollTrigger: { trigger: "#skills", start: "top 82%", once: true },
  });
  stFadeUp(page.querySelectorAll(".skill-card"), "#skills", { stagger: 0.06, y: 20 });

  gsap.from(page.querySelector(".sv-cta .cta-h2"), {
    autoAlpha: 0, y: 28, duration: 0.65,
    scrollTrigger: { trigger: "#services-cta", start: "top 82%", once: true },
  });
  gsap.from(page.querySelectorAll(".sv-cta .pill-btn"), {
    autoAlpha: 0, y: 18, stagger: 0.09, duration: 0.45,
    scrollTrigger: { trigger: "#services-cta", start: "top 80%", once: true }, delay: 0.2,
  });
}

/* --------------------------------------------------------------------------
   Cases — scroll animations
   -------------------------------------------------------------------------- */

function initCasesScrollAnimations() {
  const page = document.querySelector('[data-page="work"]');
  if (!page) return;

  stFadeUp(page.querySelectorAll(".filter-btn"), "#case-filters", { stagger: 0.07, y: 16, duration: 0.4 });
  stFadeUp(page.querySelectorAll(".case-tile"), "#cases-grid", { stagger: 0.09, y: 32, scale: 0.98 });

  gsap.from(page.querySelectorAll(".case-tab"), {
    autoAlpha: 0, y: 18, stagger: 0.06, duration: 0.45,
    scrollTrigger: { trigger: "#deep-dive", start: "top 84%", once: true },
  });

  gsap.from(page.querySelector(".cases-cta .cta-h2"), {
    autoAlpha: 0, y: 28, duration: 0.65,
    scrollTrigger: { trigger: "#cases-cta", start: "top 82%", once: true },
  });
}

/* --------------------------------------------------------------------------
   Studio — scroll animation
   -------------------------------------------------------------------------- */

function initStudioScrollAnimations() {
  const page = document.querySelector('[data-page="studio"]');
  if (!page) return;

  /* Transform-only reveal so shots are never left blank if the trigger is
     slow to fire; the page itself fades in already. */
  gsap.from(page.querySelectorAll(".studio-shot"), {
    y: 28, duration: 0.55, ease: "power2.out", stagger: 0.09,
    scrollTrigger: { trigger: page.querySelector(".studio-gallery"), start: "top 82%", once: true },
  });
}

/* --------------------------------------------------------------------------
   Contact — scroll animations
   -------------------------------------------------------------------------- */

function initContactScrollAnimations() {
  const page = document.querySelector('[data-page="contact"]');
  if (!page) return;

  gsap.from(page.querySelector(".contact-card"), {
    autoAlpha: 0, y: 28, scale: 0.98, duration: 0.7, ease: "power2.out",
    scrollTrigger: { trigger: "#contact-content", start: "top 82%", once: true },
  });
  stFadeUp(page.querySelectorAll(".booking-card, .find-me-card"), "#contact-content", { stagger: 0.1, y: 22, delay: 0.1 });
  gsap.from(page.querySelector(".tips-card"), {
    autoAlpha: 0, y: 22, duration: 0.6,
    scrollTrigger: { trigger: "#contact-content", start: "top 78%", once: true }, delay: 0.4,
  });

  /* Founder */
  gsap.from(page.querySelector(".founder-aside"), {
    autoAlpha: 0, y: 24, duration: 0.6,
    scrollTrigger: { trigger: "#founder", start: "top 80%", once: true },
  });
  stFadeUp(page.querySelectorAll(".founder-body > *"), "#founder", { stagger: 0.08, y: 22, delay: 0.1 });
}

/* --------------------------------------------------------------------------
   Footer — ScrollTrigger entrance
   -------------------------------------------------------------------------- */

function initFooterAnimation() {
  if (prefersReduced) return;

  /* Transform-only reveal (no opacity) so the global footer never gets
     left blank if the trigger is slow to fire. */
  gsap.from(".footer-brand", {
    y: 28, duration: 0.65, ease: "power2.out",
    scrollTrigger: { trigger: ".ds-footer", start: "top 88%", once: true },
  });
  gsap.from(".footer-col", {
    y: 22, duration: 0.55, ease: "power2.out", stagger: 0.1,
    scrollTrigger: { trigger: ".ds-footer", start: "top 85%", once: true }, delay: 0.15,
  });
  gsap.from(".footer-bottom", {
    y: 14, duration: 0.45, ease: "power2.out",
    scrollTrigger: { trigger: ".footer-bottom", start: "top 95%", once: true },
  });
}

/* --------------------------------------------------------------------------
   FAQ accordion height tween (called from main.js)
   -------------------------------------------------------------------------- */

function animateFaqToggle(bodyEl, open) {
  if (prefersReduced) {
    gsap.set(bodyEl, { display: open ? "block" : "none", clearProps: "height,opacity,paddingBottom" });
    return;
  }
  if (open) {
    gsap.set(bodyEl, { display: "block" });
    gsap.from(bodyEl, { height: 0, opacity: 0, paddingBottom: 0, duration: 0.32, ease: "power2.out" });
  } else {
    gsap.to(bodyEl, {
      height: 0, opacity: 0, paddingBottom: 0, duration: 0.26, ease: "power2.in",
      onComplete() { gsap.set(bodyEl, { display: "none", clearProps: "height,opacity,paddingBottom" }); },
    });
  }
}

/* --------------------------------------------------------------------------
   Case panel crossfade (called from main.js)
   -------------------------------------------------------------------------- */

function animateCasePanel(outEl, inEl) {
  gsap.killTweensOf([outEl, inEl]);
  outEl.classList.remove("is-active");
  inEl.classList.add("is-active");
  gsap.set([outEl, inEl], { clearProps: "all" });

  if (prefersReduced) return;

  gsap.fromTo(
    inEl,
    { autoAlpha: 0, y: 12 },
    { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.out", clearProps: "opacity,visibility,transform" }
  );
}

/* --------------------------------------------------------------------------
   Per-page scroll animation dispatch
   -------------------------------------------------------------------------- */

function initPageScrollAnimations(route) {
  switch (route) {
    case "home":     initHomeScrollAnimations();     break;
    case "services": initServicesScrollAnimations(); break;
    case "work":     initCasesScrollAnimations();    break;
    case "studio":   initStudioScrollAnimations();   break;
    case "contact":  initContactScrollAnimations();  break;
  }
}

/* --------------------------------------------------------------------------
   Public API — consumed by main.js
   -------------------------------------------------------------------------- */

window.animateFaqToggle = animateFaqToggle;
window.animateCasePanel = animateCasePanel;

/* --------------------------------------------------------------------------
   Boot — each real page runs its own entrance + scroll animations
   -------------------------------------------------------------------------- */

document.addEventListener("DOMContentLoaded", () => {
  animateNavEntrance();
  initFooterAnimation();

  const page  = document.querySelector(".page-view");
  const route = page ? page.dataset.page : "home";

  if (route === "home") animateHeroEntrance();
  else animatePageHero();

  if (!prefersReduced) {
    initPageScrollAnimations(route);
    /* Double rAF: layout on tick 1, paint on tick 2 — then ScrollTrigger
       measures correct element positions. */
    requestAnimationFrame(() => requestAnimationFrame(() => ScrollTrigger.refresh()));
  }
});
