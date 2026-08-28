/* ==========================================================================
   main.js — DigitalStone AI
   Router, nav, FAQ accordion, case filter/tabs, contact form.
   No GSAP animation code — that lives in animations.js.
   ========================================================================== */

/* --------------------------------------------------------------------------
   Router
   -------------------------------------------------------------------------- */

const PAGES = ["home", "services", "work", "hospitality", "studio", "contact", "privacy", "terms"];

function showPage(route) {
  if (!PAGES.includes(route)) route = "home";

  const currentPage = document.querySelector(".page-view[data-active='true']");
  const targetPage  = document.querySelector(`[data-page="${route}"]`);
  if (!targetPage || currentPage === targetPage) return;

  /* Update nav + mobile nav active states */
  document.querySelectorAll("[data-route]").forEach((link) => {
    link.classList.toggle("is-active", link.dataset.route === route);
  });

  /* Update document title */
  const titles = {
    home:     "DigitalStone AI — Intelligence that runs",
    services: "Services & Skills — DigitalStone AI",
    work:     "Case Studies — DigitalStone AI",
    hospitality: "Hospitality Demos — DigitalStone AI",
    studio:   "Studio — DigitalStone AI",
    contact:  "Contact — DigitalStone AI",
    privacy:  "Privacy Policy — DigitalStone AI",
    terms:    "Terms of Service — DigitalStone AI",
  };
  document.title = titles[route] || "DigitalStone AI";

  /* Update meta description */
  const descriptions = {
    home:     "DigitalStone AI — AI automation and consulting for hospitality. We design, build, and run AI systems that capture event revenue, control inventory and prep, and recover guest demand for restaurants, bars, and event venues.",
    services: "Six hospitality practice areas — event revenue, inventory intelligence, guest recovery, marketing studio, AI strategy, and managed operations. We design, build, and run AI. Free 45-minute diagnostic.",
    work:     "Case studies across legal, wellness, hospitality, and infrastructure. Live AI systems measured in production — not demos, not decks.",
    hospitality: "Three hospitality AI systems — event inquiry capture, inventory intelligence, and guest recovery — shown on a simulated venue dataset. Clearly labeled demonstration outcomes, not client claims.",
    studio:    "DigitalStone AI Studio — on-brand hospitality media: menus, flyers, ads, and social content generated from a brief. A creative add-on for the venues we build systems for.",
    contact:  "Start a project with DigitalStone AI. Free 45-minute diagnostic. We'll tell you whether AI is the right tool before you spend a dollar.",
    privacy:  "How DigitalStone AI collects, uses, and protects the information you share with us.",
    terms:    "The terms that govern use of the DigitalStone AI website and services.",
  };
  const descEl = document.querySelector('meta[name="description"]');
  if (descEl) descEl.setAttribute("content", descriptions[route] || descriptions.home);

  closeMobileNav();

  const swap = () => {
    if (currentPage) currentPage.removeAttribute("data-active");
    targetPage.setAttribute("data-active", "true");
    window.scrollTo({ top: 0, behavior: "instant" });
    if (window.animatePage) window.animatePage(route);
  };

  if (currentPage && window.pageTransition) {
    window.pageTransition(currentPage, targetPage, swap);
  } else {
    swap();
  }
}

/* --------------------------------------------------------------------------
   Hash routing — shareable per-page URLs, working back/forward buttons
   home -> "/"  ·  services -> "#/services"  ·  work -> "#/work"  etc.
   -------------------------------------------------------------------------- */

function routeToHash(route) {
  return route === "home" ? "#/" : `#/${route}`;
}

function hashToRoute() {
  const slug = location.hash.replace(/^#\/?/, "");
  return PAGES.includes(slug) ? slug : "home";
}

/* Navigate by updating the hash; the hashchange listener renders the page.
   If we're already on the target hash, render directly (hashchange won't fire). */
function navigate(route) {
  const target = routeToHash(route);
  if (location.hash === target || (route === "home" && location.hash === "")) {
    showPage(route);
  } else {
    location.hash = target;
  }
}

window.addEventListener("hashchange", () => showPage(hashToRoute()));

/* Wire all [data-route] controls (anchors + role="button" cards/tiles) */
document.addEventListener("click", (e) => {
  const link = e.target.closest("[data-route]");
  if (!link) return;
  e.preventDefault();
  navigate(link.dataset.route);
});

/* --------------------------------------------------------------------------
   Mobile nav — hamburger, focus trap, keyboard close
   -------------------------------------------------------------------------- */

const navEl      = document.getElementById("main-nav");
const hamburger  = navEl.querySelector(".ds-hamburger");
const mobileNav  = document.getElementById("mobile-nav");

function openMobileNav() {
  navEl.classList.add("nav-open");
  hamburger.setAttribute("aria-expanded", "true");
  hamburger.setAttribute("aria-label", "Close menu");
  mobileNav.removeAttribute("aria-hidden");
  trapFocus(mobileNav);
}

function closeMobileNav() {
  navEl.classList.remove("nav-open");
  hamburger.setAttribute("aria-expanded", "false");
  hamburger.setAttribute("aria-label", "Open menu");
  mobileNav.setAttribute("aria-hidden", "true");
  releaseFocus();
}

hamburger.addEventListener("click", () => {
  navEl.classList.contains("nav-open") ? closeMobileNav() : openMobileNav();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && navEl.classList.contains("nav-open")) {
    closeMobileNav();
    hamburger.focus();
  }
});

/* --------------------------------------------------------------------------
   Focus trap utility
   -------------------------------------------------------------------------- */

const FOCUSABLE_SEL = 'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])';
let _trapEl = null, _firstFocus = null, _lastFocus = null;

function trapFocus(el) {
  _trapEl = el;
  const focusable = Array.from(el.querySelectorAll(FOCUSABLE_SEL));
  _firstFocus = focusable[0];
  _lastFocus  = focusable[focusable.length - 1];
  if (_firstFocus) _firstFocus.focus();
  el.addEventListener("keydown", _onTrapKey);
}

function releaseFocus() {
  if (_trapEl) _trapEl.removeEventListener("keydown", _onTrapKey);
  _trapEl = _firstFocus = _lastFocus = null;
}

function _onTrapKey(e) {
  if (e.key !== "Tab") return;
  if (e.shiftKey && document.activeElement === _firstFocus) {
    e.preventDefault(); _lastFocus.focus();
  } else if (!e.shiftKey && document.activeElement === _lastFocus) {
    e.preventDefault(); _firstFocus.focus();
  }
}

/* --------------------------------------------------------------------------
   Nav scroll state
   -------------------------------------------------------------------------- */

function updateNavScrollState() {
  navEl.classList.toggle("nav--scrolled", window.scrollY > 40);
}
window.addEventListener("scroll", updateNavScrollState, { passive: true });

/* --------------------------------------------------------------------------
   FAQ Accordion
   GSAP height tween via window.animateFaqToggle (set by animations.js).
   Only one item open at a time.
   -------------------------------------------------------------------------- */

let _openFaqItem = null;

function initFaq() {
  const items = document.querySelectorAll(".faq-item");
  if (!items.length) return;

  /* Set initial display state — GSAP owns display from here */
  items.forEach((item, i) => {
    const body   = item.querySelector(".faq-body");
    const header = item.querySelector(".faq-header");
    if (i === 0) {
      _openFaqItem = item;
      header.setAttribute("aria-expanded", "true");
      body.classList.remove("faq-body--closed");
    } else {
      header.setAttribute("aria-expanded", "false");
      gsap.set(body, { display: "none" });
    }
  });

  items.forEach((item) => {
    const header = item.querySelector(".faq-header");
    const toggle = () => _toggleFaqItem(item);
    header.addEventListener("click", toggle);
    header.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
    });
  });
}

function _toggleFaqItem(item) {
  const header = item.querySelector(".faq-header");
  const body   = item.querySelector(".faq-body");
  const isOpen = header.getAttribute("aria-expanded") === "true";

  if (isOpen) {
    /* Close this item */
    header.setAttribute("aria-expanded", "false");
    if (window.animateFaqToggle) {
      window.animateFaqToggle(body, false);
    } else {
      body.classList.add("faq-body--closed");
    }
    _openFaqItem = null;
  } else {
    /* Close any currently open item first */
    if (_openFaqItem) {
      const prevHeader = _openFaqItem.querySelector(".faq-header");
      const prevBody   = _openFaqItem.querySelector(".faq-body");
      prevHeader.setAttribute("aria-expanded", "false");
      if (window.animateFaqToggle) {
        window.animateFaqToggle(prevBody, false);
      } else {
        prevBody.classList.add("faq-body--closed");
      }
    }
    /* Open new item */
    header.setAttribute("aria-expanded", "true");
    if (window.animateFaqToggle) {
      window.animateFaqToggle(body, true);
    } else {
      body.classList.remove("faq-body--closed");
    }
    _openFaqItem = item;
  }
}

/* --------------------------------------------------------------------------
   Case Studies interactions — filters, tiles, tabs, deep-dive panels
   Scoped per page-view so multiple case modules (Case Studies + Hospitality
   demos) run independently and never cross-activate each other's panels.
   -------------------------------------------------------------------------- */

function initCaseModules() {
  document.querySelectorAll(".page-view").forEach((root) => {
    if (root.querySelector(".case-panel")) initCaseModule(root);
  });
}

function initCaseModule(root) {
  const filterBtns = root.querySelectorAll(".filter-btn");
  const tiles      = root.querySelectorAll(".case-tile");
  const tabs       = root.querySelectorAll(".case-tab");

  /* Filters — show/hide tiles by vertical */
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      tiles.forEach((tile) => {
        const show = btn.dataset.filter === "All" || tile.dataset.vertical === btn.dataset.filter;
        tile.toggleAttribute("hidden", !show);
      });
    });
  });

  /* Tiles — click/keyboard switches the deep-dive panel and scrolls to it */
  tiles.forEach((tile) => {
    const activate = () => {
      _switchCasePanel(root, tile.dataset.case);
      const deepDive = root.querySelector(".deep-dive-section");
      if (deepDive) deepDive.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    tile.addEventListener("click", activate);
    tile.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(); }
    });
  });

  /* Tabs — click switches panel; arrow keys move focus between tabs */
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => _switchCasePanel(root, tab.dataset.case));
    tab.addEventListener("keydown", (e) => {
      const allTabs = Array.from(tabs);
      const idx     = allTabs.indexOf(tab);
      if (e.key === "ArrowRight") {
        e.preventDefault();
        allTabs[(idx + 1) % allTabs.length].focus();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        allTabs[(idx - 1 + allTabs.length) % allTabs.length].focus();
      }
    });
  });
}

function _switchCasePanel(root, caseId) {
  const tabs     = root.querySelectorAll(".case-tab");
  const outPanel = root.querySelector(".case-panel.is-active");
  const inPanel  = root.querySelector(`.case-panel[data-case="${caseId}"]`);

  if (!inPanel || outPanel === inPanel) return;

  /* Update tabs */
  tabs.forEach((t) => {
    const active = t.dataset.case === caseId;
    t.classList.toggle("is-active", active);
    t.setAttribute("aria-selected", String(active));
  });

  /* Sync tile active state */
  root.querySelectorAll(".case-tile").forEach((tile) => {
    tile.classList.toggle("is-active-tile", tile.dataset.case === caseId);
  });

  /* Animate the panel transition */
  if (window.animateCasePanel) {
    window.animateCasePanel(outPanel, inPanel);
  } else {
    outPanel.classList.remove("is-active");
    inPanel.classList.add("is-active");
  }
}

/* --------------------------------------------------------------------------
   Contact Form — validation, async submit, success/error states
   -------------------------------------------------------------------------- */

/* Pre-fill templates keyed by project type value */
const PROJECT_TYPE_TEMPLATES = {
  "AI Automation System":
    "I'm looking to build an AI automation system to handle [specific workflow]. The process currently involves [manual steps] and I want to automate [which parts]. My goal is [desired outcome].",
  "Lead Capture & Intake Agent":
    "I need an AI-powered lead capture and intake agent for my business. I'm currently losing [estimated %] of inquiries — especially after-hours. I'd like a system that qualifies leads, books appointments, and follows up automatically.",
  "AI Strategy & Consulting":
    "I'd like a free diagnostic session to explore where AI can add real value in my business. I want an honest assessment — including whether AI is the right tool — before committing any budget.",
  "Event & Group Inquiry Agent":
    "I run a restaurant / bar / event venue and I'm losing event and group inquiries — they come in across phone, email, Instagram, and web, and follow-up is inconsistent. I'd like a system that captures every inquiry, qualifies it against my rules, recommends a package, and keeps a clean lead record.",
  "Inventory & Prep Intelligence":
    "I want tighter control over inventory, purchasing, and prep for my venue. Today counts and usage live across POS exports, spreadsheets, and manager knowledge. I'd like deterministic variance and reorder calculations with a plain-English brief and manager approval before any purchase.",
  "Reservation & Guest Recovery":
    "During peak service we miss calls and messages and lose bookings. I'd like a system that responds immediately across phone/SMS/web, answers approved questions, checks real availability, and books or escalates — without ever inventing a reservation time.",
  "Menus, Flyers & Signage":
    "I'd like on-brand menus, flyers, and signage for my venue — printed menus, event flyers, table tents, and chalkboard-style boards — generated from a simple brief and matched to my brand.",
  "Food & Drink Photography":
    "I need mouth-watering food and drink visuals for my menus, specials, and social feeds — publish-ready imagery of my dishes and cocktails without booking a photoshoot.",
  "Ads & Promo Creative":
    "I want scroll-stopping ads and promo creative for my venue — happy hours, events, and launches — on brand and ready to run across social and print.",
  "Social & Influencer Content":
    "I'd like a steady stream of social content — and optionally a consistent digital face or persona — to keep my venue in front of guests between visits.",
};

/* Pre-fill templates keyed by quick-starter option value */
const STARTER_TEMPLATES = {
  "afterhours":
    "I'm losing customers who reach out after business hours. I need a conversational agent that responds within seconds, qualifies the lead, and books a time on my calendar — all without human involvement.",
  "automate":
    "I have a manual, repetitive workflow I'd like to automate end to end. It currently involves [manual steps] across [tools], and I want an AI system to handle the bulk of it and hand off cleanly to my team.",
  "assessment":
    "I'm not sure where AI fits in my business or whether it's the right tool. I'd like a free, no-pressure diagnostic to identify real opportunities and get a realistic picture of what's possible and what it would cost.",
  "hosp-events":
    "I run a hospitality venue and want to capture more event and group revenue. Inquiries arrive across phone, email, Instagram, and web, and too many slip through. I'd like a system that responds instantly, qualifies against my rules, recommends a package, and tracks every lead.",
  "hosp-inventory":
    "I want to control inventory, purchasing, prep, and variance for my venue with deterministic calculations and a clear manager brief — flagging stockout risks and anomalies, and requiring approval before any order goes out.",
  "hosp-recovery":
    "I'm losing bookings when staff can't answer during service. I'd like a guest recovery system that responds within seconds across phone/SMS/web, checks real availability, and books or escalates — never inventing a reservation time.",
  "studio-collateral":
    "I want on-brand collateral for my venue — menus, flyers, table tents, and signage — generated from a simple brief instead of hiring a designer.",
  "studio-food":
    "I need publish-ready food and drink photography for my menus, specials, and social feeds, without booking a studio day.",
  "studio-promo":
    "I want ads and promo creative for my events, happy hours, and launches — on brand and ready to run across social and print.",
  "studio-social":
    "I'd like consistent social content — and maybe a digital persona — to keep my venue visible between visits.",
};

function initContactForm() {
  const form = document.querySelector(".contact-form");
  if (!form) return;

  const typeSelect    = form.querySelector("#project-type");
  const starterSelect = form.querySelector("#project-starter");
  const detailsField  = form.querySelector("#project-details");

  /* Auto-fill project details from Project Type dropdown */
  if (typeSelect && detailsField) {
    typeSelect.addEventListener("change", () => {
      const tpl = PROJECT_TYPE_TEMPLATES[typeSelect.value];
      if (tpl) {
        detailsField.value = tpl;
        if (starterSelect) starterSelect.value = "";
        _clearFieldError(detailsField);
      }
    });
  }

  /* Auto-fill project details from Quick Project Starter dropdown */
  if (starterSelect && detailsField) {
    starterSelect.addEventListener("change", () => {
      const tpl = STARTER_TEMPLATES[starterSelect.value];
      if (tpl) {
        detailsField.value = tpl;
        if (typeSelect) typeSelect.value = "";
        _clearFieldError(detailsField);
      }
    });
  }

  /* Submit handler */
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!_validateForm(form)) return;

    const submit = form.querySelector(".form-submit");
    submit.textContent = "Sending…";
    submit.disabled = true;

    try {
      const res = await fetch(form.action, {
        method:  "POST",
        body:    new FormData(form),
        headers: { Accept: "application/json" },
      });

      if (res.ok) {
        _showFormSuccess();
      } else {
        _showFormSubmitError(form, "Something went wrong. Please try again.");
        submit.textContent = "Send message ›";
        submit.disabled = false;
      }
    } catch {
      _showFormSubmitError(form, "Network error. Please check your connection and try again.");
      submit.textContent = "Send message ›";
      submit.disabled = false;
    }
  });

  /* Clear field errors on input */
  form.querySelectorAll("input, textarea, select").forEach((field) => {
    field.addEventListener("input", () => _clearFieldError(field));
    field.addEventListener("change", () => _clearFieldError(field));
  });
}

function _validateForm(form) {
  let valid = true;

  form.querySelectorAll(".field-error").forEach((el) => el.remove());
  form.querySelectorAll(".input-error").forEach((el) => el.classList.remove("input-error"));

  const name    = form.querySelector('[name="name"]');
  const email   = form.querySelector('[name="email"]');
  const details = form.querySelector('[name="project_details"]');

  if (!name.value.trim()) {
    _addFieldError(name, "Name is required."); valid = false;
  }
  if (!email.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
    _addFieldError(email, "A valid email address is required."); valid = false;
  }
  if (!details.value.trim()) {
    _addFieldError(details, "Please add some project details."); valid = false;
  }

  return valid;
}

function _addFieldError(input, message) {
  input.classList.add("input-error");
  const err = document.createElement("span");
  err.className   = "field-error";
  err.textContent = message;
  err.setAttribute("role", "alert");
  input.closest("label").appendChild(err);
}

function _clearFieldError(input) {
  input.classList.remove("input-error");
  const label = input.closest("label");
  if (label) label.querySelectorAll(".field-error").forEach((el) => el.remove());
}

function _showFormSubmitError(form, message) {
  let errEl = form.querySelector(".form-submit-error");
  if (!errEl) {
    errEl = document.createElement("p");
    errEl.className = "form-submit-error";
    errEl.setAttribute("role", "alert");
    form.querySelector(".form-footer").prepend(errEl);
  }
  errEl.textContent = message;
}

function _showFormSuccess() {
  const defaultState  = document.getElementById("form-default");
  const successState  = document.getElementById("form-success");

  if (defaultState)  defaultState.classList.remove("form-state--visible");
  if (successState)  {
    successState.classList.add("form-state--visible");
    /* Animate success state in if GSAP is available */
    if (window.gsap) {
      gsap.from(".form-success-icon", { scale: 0, opacity: 0, duration: 0.5, ease: "back.out(1.7)" });
      gsap.from("#form-success .form-title, #form-success .form-intro, #form-success .pill-btn", {
        autoAlpha: 0, y: 16, stagger: 0.1, duration: 0.4, ease: "power2.out", delay: 0.2,
      });
    }
  }
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */

document.addEventListener("DOMContentLoaded", () => {
  /* Give anchors real, shareable hrefs (cards/tiles are role="button", left as-is) */
  document.querySelectorAll("a[data-route]").forEach((a) => {
    a.setAttribute("href", routeToHash(a.dataset.route));
  });
  showPage(hashToRoute());
  initFaq();
  initCaseModules();
  initContactForm();
});
