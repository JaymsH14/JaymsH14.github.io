/* ==========================================================================
   main.js — DigitalStone AI
   Nav, active-link state, FAQ accordion, case filter/tabs, contact form.
   Pages are real, server-rendered URLs (Jekyll) — no client-side router.
   GSAP animation code lives in animations.js.
   ========================================================================== */

/* --------------------------------------------------------------------------
   Active nav state — mark the link matching the current path
   -------------------------------------------------------------------------- */

function setActiveNav() {
  const path = location.pathname.replace(/index\.html$/, "") || "/";
  const section = path === "/hospitality/" ? "/case-studies/" : path; // both sit under "Our work"
  document.querySelectorAll(".ds-nav-link, .ds-nav-mobile-link").forEach((a) => {
    a.classList.toggle("is-active", a.getAttribute("href") === section);
  });
}

/* --------------------------------------------------------------------------
   Mobile nav — hamburger, focus trap, keyboard close
   -------------------------------------------------------------------------- */

const navEl     = document.getElementById("main-nav");
const hamburger = navEl.querySelector(".ds-hamburger");
const mobileNav = document.getElementById("mobile-nav");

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
   FAQ Accordion — one item open at a time. GSAP height tween via
   window.animateFaqToggle (set by animations.js).
   -------------------------------------------------------------------------- */

let _openFaqItem = null;

function initFaq() {
  const items = document.querySelectorAll(".faq-item");
  if (!items.length) return;

  items.forEach((item, i) => {
    const body   = item.querySelector(".faq-body");
    const header = item.querySelector(".faq-header");
    if (i === 0) {
      _openFaqItem = item;
      header.setAttribute("aria-expanded", "true");
      body.classList.remove("faq-body--closed");
    } else {
      header.setAttribute("aria-expanded", "false");
      if (window.gsap) gsap.set(body, { display: "none" });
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
    header.setAttribute("aria-expanded", "false");
    if (window.animateFaqToggle) window.animateFaqToggle(body, false);
    else body.classList.add("faq-body--closed");
    _openFaqItem = null;
  } else {
    if (_openFaqItem) {
      const prevHeader = _openFaqItem.querySelector(".faq-header");
      const prevBody   = _openFaqItem.querySelector(".faq-body");
      prevHeader.setAttribute("aria-expanded", "false");
      if (window.animateFaqToggle) window.animateFaqToggle(prevBody, false);
      else prevBody.classList.add("faq-body--closed");
    }
    header.setAttribute("aria-expanded", "true");
    if (window.animateFaqToggle) window.animateFaqToggle(body, true);
    else body.classList.remove("faq-body--closed");
    _openFaqItem = item;
  }
}

/* --------------------------------------------------------------------------
   Case Studies interactions — filters, tiles, tabs, deep-dive panels
   Scoped per page so Case Studies and Hospitality demos run independently.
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

  const openLinkedPanel = () => {
    const panel = document.getElementById(window.location.hash.slice(1));
    if (!panel?.matches(".case-panel") || !root.contains(panel)) return;
    _switchCasePanel(root, panel.dataset.case);
  };
  openLinkedPanel();
  window.addEventListener("hashchange", openLinkedPanel);
}

function _switchCasePanel(root, caseId) {
  const tabs     = root.querySelectorAll(".case-tab");
  const outPanel = root.querySelector(".case-panel.is-active");
  const inPanel  = root.querySelector(`.case-panel[data-case="${caseId}"]`);

  if (!inPanel || outPanel === inPanel) return;

  tabs.forEach((t) => {
    const active = t.dataset.case === caseId;
    t.classList.toggle("is-active", active);
    t.setAttribute("aria-selected", String(active));
  });

  root.querySelectorAll(".case-tile").forEach((tile) => {
    tile.classList.toggle("is-active-tile", tile.dataset.case === caseId);
  });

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

const PROJECT_TYPE_TEMPLATES = {
  "Just a question": "",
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

const STARTER_TEMPLATES = {
  "afterhours":
    "I'm losing customers who reach out after business hours. I need a conversational agent that responds within seconds, qualifies the lead, and books a time on my calendar — all without human involvement.",
  "automate":
    "I have a manual, repetitive workflow I'd like to automate end to end. It currently involves [manual steps] across [tools], and I want an AI system to handle the bulk of it and hand off cleanly to my team.",
  "assessment":
    "I'm not sure where AI fits in my business or whether it's the right tool. I'd like a free, no-pressure diagnostic to identify real opportunities and get a realistic picture of what's possible and what it would cost.",
  "challenge":
    "I have a problem that isn't one of your examples.\n\nWhat's happening: \nHow often it happens, and who it affects: \nHow we handle it today: \nWhat a good result would look like: ",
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

/** Reads what Digital HQ put after the # in the link: the office, and the visitor's numbers. */
function readHqDetails(form) {
  const details = new URLSearchParams(window.location.hash.slice(1));
  const office = details.get("hq");
  if (!office) return "";
  form.elements._subject.value = `Digital HQ inquiry: ${office.slice(0, 40)}`;
  const numbers = details.get("numbers");
  if (!numbers) return "";
  form.querySelector("#hq-note").hidden = false;
  form.querySelector("#project-details").rows = 16;
  return `\n\n${numbers}`;
}

function initContactForm() {
  const form = document.querySelector(".contact-form");
  if (!form) return;

  const typeSelect    = form.querySelector("#project-type");
  const starterSelect = form.querySelector("#project-starter");
  const detailsField  = form.querySelector("#project-details");

  const hqNumbers     = readHqDetails(form);

  let filled = "";
  /** Starts the message for the visitor, but never replaces words they typed. */
  const fillDetails = (template) => {
    if (detailsField.value !== filled) return;
    detailsField.value = template + hqNumbers;
    filled = detailsField.value;
    _clearFieldError(detailsField);
  };

  if (typeSelect && detailsField) {
    typeSelect.addEventListener("change", () => {
      const tpl = PROJECT_TYPE_TEMPLATES[typeSelect.value];
      if (tpl !== undefined) {
        fillDetails(tpl);
        if (starterSelect) starterSelect.value = "";
      }
    });
  }

  if (starterSelect && detailsField) {
    starterSelect.addEventListener("change", () => {
      const tpl = STARTER_TEMPLATES[starterSelect.value];
      if (tpl) {
        fillDetails(tpl);
        if (typeSelect) typeSelect.value = "";
      }
    });

    const starter = new URLSearchParams(window.location.search).get("starter");
    if (Object.hasOwn(STARTER_TEMPLATES, starter) && !starterSelect.value && !detailsField.value) {
      starterSelect.value = starter;
      fillDetails(STARTER_TEMPLATES[starter]);
    }
  }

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
        _showFormSubmitError(form, `Something went wrong. Please try again, or email ${form.dataset.email}.`);
        submit.textContent = "Send message ›";
        submit.disabled = false;
      }
    } catch {
      _showFormSubmitError(form, `Network error. Please check your connection and try again, or email ${form.dataset.email}.`);
      submit.textContent = "Send message ›";
      submit.disabled = false;
    }
  });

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
    _addFieldError(details, "Please write a message."); valid = false;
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
  const defaultState = document.getElementById("form-default");
  const successState = document.getElementById("form-success");

  if (defaultState) defaultState.classList.remove("form-state--visible");
  if (successState) {
    successState.classList.add("form-state--visible");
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
  setActiveNav();
  initFaq();
  initCaseModules();
  initContactForm();
});
