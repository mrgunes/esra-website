/* ============================================================
   ESRA Architects — script.js
   Vanilla JS. No libraries. No globals leaked.
   ============================================================ */
(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------------- Project data ---------------- */
  const PROJECTS = [
    {
      id: "house-of-light",
      title: "House of Light",
      category: "Residential",
      location: "Brooklyn, NY",
      year: "2024",
      scope: "Full architectural design",
      image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&h=600&q=75",
      description: "A private residence organized around natural light, framed views, and quiet material transitions.",
      challenge: "Creating privacy and openness on a compact urban plot.",
      solution: "Layered courtyards, controlled openings, and warm stone finishes create a calm interior sequence."
    },
    {
      id: "courtyard-residence",
      title: "Courtyard Residence",
      category: "Residential",
      location: "The Hamptons, NY",
      year: "2023",
      scope: "Architecture and interiors",
      image: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=800&h=600&q=75",
      description: "A family home shaped around a protected inner courtyard and flexible living spaces.",
      challenge: "Balancing family privacy with generous social areas.",
      solution: "The plan wraps around a shaded courtyard, allowing daylight and outdoor living without exposure."
    },
    {
      id: "urban-workspace",
      title: "Urban Workspace",
      category: "Commercial",
      location: "SoHo, Manhattan",
      year: "2024",
      scope: "Workplace concept design",
      image: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=800&h=600&q=75",
      description: "A compact office environment balancing productivity, warmth, and spatial clarity.",
      challenge: "Making a small workplace feel open without losing acoustic control.",
      solution: "Glass partitions, warm timber, and layered work zones create focus and flexibility."
    },
    {
      id: "stone-apartment",
      title: "Stone Apartment",
      category: "Interior",
      location: "Tribeca, Manhattan",
      year: "2022",
      scope: "Interior architecture",
      image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&h=600&q=75",
      description: "A refined apartment renovation using natural stone, oak, and controlled lighting.",
      challenge: "Upgrading a standard apartment shell into a calm high-end residence.",
      solution: "Built-in storage, indirect lighting, and a restrained material palette create visual continuity."
    },
    {
      id: "heritage-renewal",
      title: "Heritage Renewal",
      category: "Renovation",
      location: "Upper West Side, NYC",
      year: "2021",
      scope: "Renovation and adaptive reuse",
      image: "https://images.unsplash.com/photo-1459767129954-1b1c1f9b9ace?auto=format&fit=crop&w=800&h=600&q=75",
      description: "A careful renewal concept that preserves historical character while improving daily function.",
      challenge: "Introducing modern comfort without erasing existing architectural identity.",
      solution: "Original details are retained while services, circulation, and lighting are carefully upgraded."
    },
    {
      id: "gallery-house",
      title: "Gallery House",
      category: "Residential",
      location: "Hudson Valley, NY",
      year: "2025",
      scope: "Concept and technical design",
      image: "https://images.unsplash.com/photo-1557778149-ff60d55dc145?auto=format&fit=crop&w=800&h=600&q=75",
      description: "A contemporary home designed as a calm sequence of rooms for art, family, and landscape.",
      challenge: "Creating a home that feels both private and gallery-like.",
      solution: "Long walls, indirect daylight, and simple volumes create spaces for art and everyday life."
    }
  ];

  /* ---------------- Helpers ---------------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // Mark broken media so CSS fallbacks (gradient placeholders) show instead.
  function watchMedia(el, frame, label) {
    if (!el || !frame) return;
    frame.dataset.placeholder = label || "image placeholder";
    const markMissing = () => frame.classList.add("media-missing");
    el.addEventListener("error", markMissing, true);
    // <video> fires load errors on its <source> children, not itself.
    // Only the LAST source failing means no playable candidate remains.
    const sources = $$("source", el);
    if (sources.length) sources[sources.length - 1].addEventListener("error", markMissing);
    if (el.tagName === "IMG" && el.complete && el.naturalWidth === 0 && el.getAttribute("src")) {
      frame.classList.add("media-missing");
    }
  }

  /* ---------------- Mobile navigation ---------------- */
  function initNav() {
    const toggle = $("#nav-toggle");
    const nav = $("#site-nav");
    if (!toggle || !nav) return;

    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      nav.classList.toggle("is-open", open);
    };

    toggle.addEventListener("click", () => {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });

    // Close menu when a nav link is clicked
    nav.addEventListener("click", (e) => {
      if (e.target.closest("a")) setOpen(false);
    });
  }

  /* ---------------- Active nav highlighting ---------------- */
  function initActiveNav() {
    const links = $$(".nav-link");
    if (!links.length || !("IntersectionObserver" in window)) return;

    const map = new Map(); // section id -> link
    links.forEach((link) => {
      const id = link.getAttribute("href").slice(1);
      const section = document.getElementById(id);
      if (section) map.set(section, link);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            links.forEach((l) => l.classList.remove("is-active"));
            const link = map.get(entry.target);
            if (link) link.classList.add("is-active");
          }
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );

    map.forEach((_, section) => observer.observe(section));
  }

  /* ---------------- Smooth scroll ---------------- */
  function initSmoothScroll() {
    document.addEventListener("click", (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      const id = link.getAttribute("href").slice(1);
      if (!id) return; // plain "#" placeholders (social links)
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView === undefined
        ? (window.location.hash = id)
        : window.scrollTo({
            top: target.getBoundingClientRect().top + window.scrollY - 72,
            behavior: prefersReducedMotion.matches ? "auto" : "smooth"
          });
      history.pushState(null, "", "#" + id);
    });
  }

  /* ---------------- Hero video ---------------- */
  function initHeroVideo() {
    const video = $("#hero-video");
    const control = $("#video-control");
    const media = $(".hero-media");
    if (!video || !control) return;

    watchMedia(video, media, "hero video placeholder");
    // Also detect missing poster gracefully (video bg gradient covers it).

    let playing = false;

    const setState = (isPlaying) => {
      playing = isPlaying;
      control.textContent = isPlaying ? "Pause video" : "Play video";
      control.setAttribute("aria-pressed", String(!isPlaying));
    };

    const tryPlay = () => {
      const p = video.play();
      if (p && typeof p.then === "function") {
        p.then(() => setState(true)).catch(() => setState(false));
      } else {
        setState(true);
      }
    };

    if (prefersReducedMotion.matches) {
      setState(false); // show poster, no autoplay
    } else {
      tryPlay();
    }

    control.addEventListener("click", () => {
      if (playing) {
        video.pause();
        setState(false);
      } else {
        tryPlay();
      }
    });

    // If reduced-motion preference changes at runtime, pause.
    prefersReducedMotion.addEventListener?.("change", (e) => {
      if (e.matches && playing) {
        video.pause();
        setState(false);
      }
    });
  }

  /* ---------------- Project cards ---------------- */
  function renderProjects() {
    const grid = $("#project-grid");
    if (!grid) return;

    PROJECTS.forEach((p, i) => {
      const li = document.createElement("li");
      li.className = "project-card reveal";
      li.dataset.category = p.category;

      const btnId = `project-btn-${p.id}`;

      li.innerHTML = `
        <figure class="media-frame project-media">
          <img src="${p.image}" alt="${p.title} — ${p.description}" width="800" height="600" loading="lazy">
        </figure>
        <div class="project-body">
          <p class="project-meta">
            <span>${p.category}</span><span class="sep" aria-hidden="true">·</span>
            <span>${p.location}</span><span class="sep" aria-hidden="true">·</span>
            <span>${p.year}</span>
          </p>
          <h3 class="project-title">${p.title}</h3>
          <p class="project-desc">${p.description}</p>
          <button class="project-view" type="button" id="${btnId}" data-project="${i}">View project</button>
        </div>`;

      watchMedia($("img", li), $(".media-frame", li), `${p.title} — sample image`);

      // Whole card is clickable; button remains the accessible control.
      li.addEventListener("click", (e) => {
        if (e.target.closest(".project-view")) return;
        openModal(i, $(".project-view", li));
      });

      $(".project-view", li).addEventListener("click", () => openModal(i, $(".project-view", li)));

      grid.appendChild(li);
    });
  }

  /* ---------------- Project filtering ---------------- */
  function initFilters() {
    const bar = $("#filter-bar");
    const grid = $("#project-grid");
    if (!bar || !grid) return;

    bar.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn");
      if (!btn) return;

      $$(".filter-btn", bar).forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      const filter = btn.dataset.filter;
      $$(".project-card", grid).forEach((card) => {
        const show = filter === "all" || card.dataset.category === filter;
        const wasHidden = card.classList.contains("is-hidden");
        card.classList.toggle("is-hidden", !show);
        card.classList.remove("is-entering");
        if (show && wasHidden && !prefersReducedMotion.matches) {
          card.classList.add("is-entering");
          card.addEventListener("animationend", () => card.classList.remove("is-entering"), { once: true });
        }
      });
    });
  }

  /* ---------------- Modal / lightbox ---------------- */
  const modal = {
    el: null,
    lastFocused: null,
    keyHandler: null
  };

  function openModal(index, triggerEl) {
    const p = PROJECTS[index];
    const el = $("#project-modal");
    if (!p || !el) return;

    modal.el = el;
    modal.lastFocused = triggerEl || document.activeElement;

    const img = $("#modal-image");
    img.src = p.image;
    img.alt = `${p.title} — ${p.description}`;
    watchMedia(img, $(".modal-media", el), `${p.title} — sample image`);
    $(".modal-media", el).classList.remove("media-missing");

    $("#modal-meta").textContent = `${p.category} · ${p.location} · ${p.year}`;
    $("#modal-title").textContent = p.title;
    $("#modal-scope").textContent = p.scope;
    $("#modal-challenge").textContent = p.challenge;
    $("#modal-solution").textContent = p.solution;

    el.hidden = false;
    document.body.classList.add("modal-open");

    const focusables = () =>
      $$('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])', el)
        .filter((n) => !n.disabled && n.offsetParent !== null);

    $(".modal-close", el).focus();

    modal.keyHandler = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeModal();
        return;
      }
      if (e.key === "Tab") {
        const items = focusables();
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", modal.keyHandler);
  }

  function closeModal() {
    if (!modal.el) return;
    modal.el.hidden = true;
    document.body.classList.remove("modal-open");
    document.removeEventListener("keydown", modal.keyHandler);
    if (modal.lastFocused && document.contains(modal.lastFocused)) {
      modal.lastFocused.focus();
    }
    modal.el = null;
    modal.lastFocused = null;
  }

  function initModal() {
    const el = $("#project-modal");
    if (!el) return;
    el.addEventListener("click", (e) => {
      if (e.target.closest("[data-modal-close]")) closeModal();
    });
  }

  /* ---------------- FAQ accordion ---------------- */
  function initFaq() {
    const list = $("#faq-list");
    if (!list) return;

    const triggers = $$(".faq-trigger", list);

    const collapse = (trigger) => {
      const panel = document.getElementById(trigger.getAttribute("aria-controls"));
      trigger.setAttribute("aria-expanded", "false");
      if (prefersReducedMotion.matches) {
        panel.hidden = true;
        panel.style.height = "";
        return;
      }
      panel.style.height = panel.scrollHeight + "px";
      requestAnimationFrame(() => {
        panel.style.height = "0px";
      });
      panel.addEventListener(
        "transitionend",
        () => {
          panel.hidden = true;
          panel.style.height = "";
        },
        { once: true }
      );
    };

    const expand = (trigger) => {
      const panel = document.getElementById(trigger.getAttribute("aria-controls"));
      trigger.setAttribute("aria-expanded", "true");
      panel.hidden = false;
      if (prefersReducedMotion.matches) {
        panel.style.height = "";
        return;
      }
      panel.style.height = "0px";
      requestAnimationFrame(() => {
        panel.style.height = panel.scrollHeight + "px";
      });
      panel.addEventListener(
        "transitionend",
        () => {
          panel.style.height = "";
        },
        { once: true }
      );
    };

    triggers.forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const isOpen = trigger.getAttribute("aria-expanded") === "true";
        // Close any other open item (single-open behavior)
        triggers.forEach((t) => {
          if (t !== trigger && t.getAttribute("aria-expanded") === "true") collapse(t);
        });
        isOpen ? collapse(trigger) : expand(trigger);
      });
    });
  }

  /* ---------------- Contact form ---------------- */
  function initForm() {
    const form = $("#contact-form");
    if (!form) return;

    const fields = {
      name: { input: $("#cf-name"), error: $("#cf-name-error") },
      email: { input: $("#cf-email"), error: $("#cf-email-error") },
      type: { input: $("#cf-type"), error: $("#cf-type-error") },
      message: { input: $("#cf-message"), error: $("#cf-message-error") }
    };

    const setError = (field, message) => {
      field.input.setAttribute("aria-invalid", "true");
      field.error.textContent = message;
      field.error.hidden = false;
    };

    const clearError = (field) => {
      field.input.removeAttribute("aria-invalid");
      field.error.textContent = "";
      field.error.hidden = true;
    };

    const validators = {
      name: (v) => (v.trim() ? "" : "Please enter your name."),
      email: (v) => {
        if (!v.trim()) return "Please enter your email address.";
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Please enter a valid email address.";
      },
      type: (v) => (v ? "" : "Please select a project type."),
      message: (v) => {
        if (!v.trim()) return "Please tell us a little about your project.";
        return v.trim().length >= 20 ? "" : "Please write at least 20 characters so we understand the project.";
      }
    };

    Object.entries(fields).forEach(([key, field]) => {
      field.input.addEventListener("input", () => {
        if (field.input.hasAttribute("aria-invalid")) {
          const msg = validators[key](field.input.value);
          msg ? setError(field, msg) : clearError(field);
        }
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      let firstInvalid = null;
      Object.entries(fields).forEach(([key, field]) => {
        const msg = validators[key](field.input.value);
        if (msg) {
          setError(field, msg);
          if (!firstInvalid) firstInvalid = field.input;
        } else {
          clearError(field);
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      // Success: show state + open mailto draft
      const name = fields.name.input.value.trim();
      const email = fields.email.input.value.trim();
      const phone = $("#cf-phone").value.trim();
      const type = fields.type.input.value;
      const budget = $("#cf-budget").value;
      const message = fields.message.input.value.trim();

      const subject = `Project inquiry — ${type} — ${name}`;
      const bodyLines = [
        `Name: ${name}`,
        `Email: ${email}`,
        phone ? `Phone: ${phone}` : null,
        `Project type: ${type}`,
        budget ? `Budget range: ${budget}` : null,
        "",
        "Message:",
        message
      ].filter((l) => l !== null);

      const mailto =
        "mailto:studio@esraeyuboglu.com" +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(bodyLines.join("\n"));

      const success = $("#form-success");
      success.hidden = false;
      success.focus?.();

      window.location.href = mailto;
    });
  }

  /* ---------------- Reveal on scroll ---------------- */
  function initReveal() {
    const items = $$(".reveal");
    if (!items.length) return;

    // Stagger siblings: each .reveal gets a small delay based on its position
    // among .reveal elements sharing the same parent.
    const groups = new Map();
    items.forEach((el) => {
      const n = groups.get(el.parentElement) || 0;
      el.style.setProperty("--reveal-delay", Math.min(n * 90, 450) + "ms");
      groups.set(el.parentElement, n + 1);
    });

    if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    // Immediately reveal anything already in (or near) the viewport so content
    // is never invisible even if the observer is slow to fire.
    const vh = window.innerHeight || document.documentElement.clientHeight;
    items.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 1.1 && r.bottom > 0) el.classList.add("is-visible");
    });

    // Safety net: if the observer never fires, reveal everything.
    const failsafe = window.setTimeout(() => {
      items.forEach((el) => el.classList.add("is-visible"));
    }, 2500);

    const observer = new IntersectionObserver(
      (entries) => {
        window.clearTimeout(failsafe);
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -5% 0px" }
    );

    items.forEach((el) => {
      if (!el.classList.contains("is-visible")) observer.observe(el);
    });
  }

  /* ---------------- Animated stat counters ---------------- */
  function initCounters() {
    const targets = $$(".stat dd, .hero-meta strong").filter((el) => /^\d/.test(el.textContent.trim()));
    if (!targets.length || prefersReducedMotion.matches || !("IntersectionObserver" in window)) return;

    const animate = (el) => {
      const raw = el.textContent.trim();
      const num = parseInt(raw, 10);
      const suffix = raw.replace(/^\d+/, "");
      const dur = 1100;
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(num * eased) + suffix;
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animate(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    targets.forEach((el) => observer.observe(el));
  }

  /* ---------------- Studio image fallback ---------------- */
  function initStaticMedia() {
    const studioImg = $(".studio-frame img");
    watchMedia(studioImg, $(".studio-frame"), "studio workspace photo");
  }

  /* ---------------- Footer year ---------------- */
  function initYear() {
    const year = $("#year");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  /* ---------------- Boot ---------------- */
  document.addEventListener("DOMContentLoaded", () => {
    initNav();
    initActiveNav();
    initSmoothScroll();
    initHeroVideo();
    renderProjects();
    initFilters();
    initModal();
    initFaq();
    initForm();
    initReveal();
    initCounters();
    initStaticMedia();
    initYear();
  });
})();
