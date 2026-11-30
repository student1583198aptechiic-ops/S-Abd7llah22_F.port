/* ==========================================================================
   Portfolio interactions. All external links come from assets/site-config.js.
   Empty config values keep unverified buttons and sections hidden.
   ========================================================================== */

(() => {
  "use strict";

  const cfg = window.SITE_CONFIG || {};
  const root = document.documentElement;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── Config-driven content ───────────────────────────────────────────── */

  function applyConfig() {
    const identity = cfg.identity || {};

    document.querySelectorAll("[data-cv-link]").forEach((link) => {
      if (!(cfg.cv && cfg.cv.enabled && cfg.cv.file)) return;
      link.href = cfg.cv.file;
      link.download = cfg.cv.label || "CV.pdf";
      link.hidden = false;
    });

    const photo = document.querySelector("[data-profile-photo]");
    if (photo && cfg.profilePhoto && cfg.profilePhoto.enabled && cfg.profilePhoto.file) {
      photo.src = cfg.profilePhoto.file;
      photo.alt = cfg.profilePhoto.alt || `Portrait of ${identity.name || "the developer"}`;
      photo.hidden = false;
      document.querySelector("[data-monogram]")?.setAttribute("hidden", "");
    }

    const github = cfg.github || {};
    const githubSection = document.querySelector("[data-github-section]");
    if (githubSection && github.enabled && github.profileUrl) {
      githubSection.hidden = false;
      const navLink = document.querySelector("[data-github-nav]");
      if (navLink) navLink.hidden = false;
      const profile = document.querySelector("[data-github-profile]");
      if (profile) profile.href = github.profileUrl;
      const username = document.querySelector("[data-github-username]");
      if (username) {
        username.textContent = github.username
          ? `@${github.username}`
          : "GitHub profile";
      }

      const repoWrap = document.querySelector("[data-github-repos]");
      if (repoWrap) {
        const links = [];
        const seen = new Set();
        Object.values(cfg.repositories || {}).forEach((url) => {
          if (!url || seen.has(url)) return;
          seen.add(url);
          const link = document.createElement("a");
          link.href = url;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = url.split("/").filter(Boolean).pop() || "Repository";
          links.push(link);
        });
        if (links.length) repoWrap.append(...links);
        else repoWrap.textContent = "No public repositories are configured yet.";
      }
    }

    const whatsapp = cfg.whatsapp || {};
    const waLink = document.querySelector("[data-whatsapp-link]");
    if (waLink && whatsapp.enabled && whatsapp.number) {
      const digits = String(whatsapp.number).replace(/[^\d]/g, "");
      const number = digits.startsWith("0") ? `92${digits.slice(1)}` : digits;
      const text = encodeURIComponent(whatsapp.message || "Hello");
      waLink.href = `https://wa.me/${number}?text=${text}`;
      const waLabel = document.querySelector("[data-whatsapp-label]");
      if (waLabel) waLabel.textContent = whatsapp.display || number;
      waLink.hidden = false;
    }

    const socialWrap = document.querySelector("[data-social-links]");
    if (socialWrap && Array.isArray(cfg.social) && cfg.social.length) {
      cfg.social.forEach((item) => {
        if (!item || !item.url || !item.label) return;
        const link = document.createElement("a");
        link.href = item.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = item.label;
        socialWrap.append(link);
      });
      if (socialWrap.children.length) socialWrap.hidden = false;
    }
  }

  applyConfig();

  /* ── Ambient aurora canvas (throttled and hidden-tab aware) ──────────── */

  const canvas = document.getElementById("scene");
  const ctx = canvas && canvas.getContext("2d");
  let sceneWidth = 0;
  let sceneHeight = 0;
  let lastFrame = 0;
  let specks = [];

  const auroraBands = [
    { at: 0.28, sway: 0.1, speed: 0.00016, rgb: "37, 99, 235", alpha: 0.14, phase: 0 },
    { at: 0.54, sway: 0.13, speed: 0.00011, rgb: "122, 184, 255", alpha: 0.1, phase: 2.1 },
    { at: 0.78, sway: 0.09, speed: 0.0002, rgb: "213, 175, 105", alpha: 0.09, phase: 4.2 },
  ];

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    sceneWidth = window.innerWidth;
    sceneHeight = window.innerHeight;
    canvas.width = sceneWidth * dpr;
    canvas.height = sceneHeight * dpr;
    canvas.style.width = `${sceneWidth}px`;
    canvas.style.height = `${sceneHeight}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    specks = Array.from({ length: 14 }, () => ({
      x: Math.random() * sceneWidth,
      y: Math.random() * sceneHeight * 0.8,
      r: Math.random() * 1.2 + 0.4,
      phase: Math.random() * 8,
    }));
  }

  function waveHeight(x, band, phase) {
    return (
      Math.sin(x / 260 + phase) * sceneHeight * band.sway +
      Math.sin(x / 110 - phase * 1.4) * sceneHeight * band.sway * 0.3
    );
  }

  function drawScene(time = 0) {
    if (!ctx || document.hidden) {
      requestAnimationFrame(drawScene);
      return;
    }

    /* About 30 fps keeps the ambient effect smooth without burning CPU. */
    if (time - lastFrame < 33) {
      requestAnimationFrame(drawScene);
      return;
    }
    lastFrame = time;

    ctx.clearRect(0, 0, sceneWidth, sceneHeight);
    const isDark = root.classList.contains("dark");

    auroraBands.forEach((band) => {
      const phase = time * band.speed + band.phase;
      const baseY = sceneHeight * band.at;
      const alpha = isDark ? band.alpha : band.alpha * 0.55;

      ctx.beginPath();
      ctx.moveTo(0, sceneHeight);
      for (let x = 0; x <= sceneWidth + 24; x += 24) {
        ctx.lineTo(x, baseY + waveHeight(x, band, phase));
      }
      ctx.lineTo(sceneWidth, sceneHeight);
      ctx.closePath();

      const gradient = ctx.createLinearGradient(
        0,
        baseY - sceneHeight * 0.18,
        0,
        sceneHeight
      );
      gradient.addColorStop(0, `rgba(${band.rgb}, ${alpha})`);
      gradient.addColorStop(0.55, `rgba(${band.rgb}, ${alpha * 0.35})`);
      gradient.addColorStop(1, `rgba(${band.rgb}, 0)`);
      ctx.fillStyle = gradient;
      ctx.fill();

      ctx.beginPath();
      for (let x = 0; x <= sceneWidth + 24; x += 24) {
        const y = baseY + waveHeight(x, band, phase);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(${band.rgb}, ${alpha * 1.7})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    specks.forEach((speck) => {
      ctx.beginPath();
      ctx.arc(speck.x, speck.y, speck.r, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? "rgba(234, 242, 255, 0.5)" : "rgba(37, 99, 235, 0.35)";
      ctx.globalAlpha = 0.35 + Math.sin(time / 1200 + speck.phase) * 0.2;
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    requestAnimationFrame(drawScene);
  }

  if (canvas && ctx && !prefersReducedMotion) {
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas, { passive: true });
    requestAnimationFrame(drawScene);
  }

  /* ── Reveal on scroll ─────────────────────────────────────────────────── */

  const revealTargets = [...document.querySelectorAll(".reveal")];
  const revealAll = () => revealTargets.forEach((el) => el.classList.add("visible"));

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.1 }
    );
    revealTargets.forEach((el) => revealObserver.observe(el));

    /* Falls back safely if the observer never fires (some embedded browsers). */
    setTimeout(() => {
      revealTargets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) el.classList.add("visible");
      });
    }, 120);
    setTimeout(revealAll, 1200);
  } else {
    revealAll();
  }

  /* ── Mobile menu ──────────────────────────────────────────────────────── */

  const menu = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");

  function closeMenu() {
    if (!menu || !navLinks) return;
    navLinks.classList.remove("open");
    menu.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-label", "Open menu");
    menu.textContent = "Menu";
  }

  if (menu && navLinks) {
    menu.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      menu.setAttribute("aria-expanded", String(open));
      menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      menu.textContent = open ? "Close" : "Menu";
    });
    navLinks.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 700) closeMenu();
    }, { passive: true });
  }

  /* ── Theme toggle with LocalStorage ──────────────────────────────────── */

  const themeToggle = document.querySelector(".theme-toggle");

  function syncThemeLabel() {
    if (!themeToggle) return;
    const isDark = root.classList.contains("dark");
    themeToggle.textContent = isDark ? "☀" : "☾";
    themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    themeToggle.setAttribute("aria-pressed", String(isDark));
  }

  syncThemeLabel();

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const rect = themeToggle.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );
      root.style.setProperty("--theme-x", `${x}px`);
      root.style.setProperty("--theme-y", `${y}px`);
      root.style.setProperty("--theme-r", `${radius}px`);

      const applyTheme = () => {
        const isDark = root.classList.toggle("dark");
        try {
          localStorage.setItem("portfolio-theme", isDark ? "dark" : "light");
        } catch (_) {
          /* Storage may be blocked; the theme still works for this visit. */
        }
        syncThemeLabel();
      };

      if (document.startViewTransition && !prefersReducedMotion) {
        document.startViewTransition(applyTheme);
      } else {
        applyTheme();
      }
    });
  }

  /* ── Active section in navigation ────────────────────────────────────── */

  const sections = [...document.querySelectorAll("main section[id]")].filter(
    (section) => !section.hidden
  );
  const navAnchors = [...document.querySelectorAll(".nav-links a")];

  if ("IntersectionObserver" in window && sections.length && navAnchors.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navAnchors.forEach((link) => {
            const active = link.getAttribute("href") === `#${entry.target.id}`;
            link.classList.toggle("active", active);
            if (active) link.setAttribute("aria-current", "true");
            else link.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-42% 0px -52% 0px" }
    );
    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* ── Project content ──────────────────────────────────────────────────── */

  const PROJECTS = {
    "sports-store": {
      title: "Sports Store",
      status: "Completed demo",
      category: "demo",
      caption: "STOREFRONT / HOME + SHOP + ABOUT + CONTACT",
      tech: "HTML · CSS · JavaScript",
      image: "assets/screenshots/sports-store.png",
      imageAlt: "Sports Store product catalog with filters and cart",
      preview: "projects/sports-shop.html",
      desc: "A responsive storefront demo with a persistent cart, category filters, product search and a product detail view. The home, shop, about and contact pages share one navigation and design system.",
      points: [
        "Add, update and remove cart items with live quantity and total",
        "Filter products by category and search by name",
        "Open a product detail panel from any product card",
        "Cart state persists in LocalStorage",
      ],
      backend: "None — client-side demo",
      database: "LocalStorage (cart state)",
    },
    "jquery-effects": {
      title: "jQuery Effects Playground",
      status: "Completed demo",
      category: "demo",
      caption: "DOM PLAYGROUND / INTERACTIVE EFFECTS",
      tech: "HTML · CSS · JavaScript",
      image: "assets/screenshots/jquery-effects.png",
      imageAlt: "Effects Playground with buttons and event log",
      preview: "projects/jquery-effects.html",
      desc: "The classic jQuery-style effects playground rebuilt with modern vanilla JavaScript. Each control performs a visible DOM change and logs the action.",
      points: [
        "Show, hide, toggle, fade, slide and animate controls",
        "Reusable state handling instead of duplicated event code",
        "Event log shows the last five actions",
      ],
      backend: "None — client-side demo",
      database: "None",
    },
    "contact-form": {
      title: "Contact Form",
      status: "Completed demo",
      category: "demo",
      caption: "FORM / VALIDATION FLOW",
      tech: "HTML · CSS · JavaScript",
      image: "assets/screenshots/contact-form.png",
      imageAlt: "Validated contact form demo",
      preview: "projects/contact-form.html",
      desc: "A four-field contact form with inline validation and a truthful mailto handoff. It never claims a message was delivered by a server that does not exist.",
      points: [
        "Name, email, subject and message validation",
        "Inline errors with aria-invalid and live status text",
        "Prefilled email handoff to your mail app",
      ],
      backend: "None — mailto handoff; endpoint can be configured",
      database: "None",
    },
    "marksheet-generator": {
      title: "Marksheet Generator",
      status: "Completed demo",
      category: "demo",
      caption: "CALCULATOR / TOTAL + PERCENTAGE + GRADE",
      tech: "HTML · CSS · JavaScript",
      image: "assets/screenshots/marksheet-generator.png",
      imageAlt: "Generated marksheet with totals and grade",
      preview: "projects/marksheet.html",
      desc: "Enter five subject marks from 0 to 100. The page validates every input, calculates total and percentage, assigns a grade and produces a printable marksheet.",
      points: [
        "Range and empty-value validation for every subject",
        "Automatic total, percentage and grade calculation",
        "Print button styles the marksheet for paper or PDF",
      ],
      backend: "None — client-side calculation",
      database: "None",
    },
    "todo-app": {
      title: "Todo Application",
      status: "Completed demo",
      category: "demo",
      caption: "TASK MANAGER / LOCALSTORAGE",
      tech: "HTML · CSS · JavaScript",
      image: "assets/screenshots/todo-app.png",
      imageAlt: "Todo application with pending and completed tasks",
      preview: "projects/todo.html",
      desc: "A practical task manager with add, edit, complete, delete and filter controls. Tasks are saved in LocalStorage so they survive a refresh.",
      points: [
        "Add and edit tasks inline",
        "Mark tasks complete and filter all, pending or completed",
        "Delete a single task or clear completed tasks",
        "LocalStorage persistence with a clear-all action",
      ],
      backend: "None — client-side demo",
      database: "LocalStorage (tasks)",
    },
    "hotel-management": {
      title: "Hotel Management System",
      status: "In development — foundation only",
      category: "fullstack",
      caption: "MERN PLAN / CURRENT REACT + VITE FOUNDATION",
      tech: "React 19 · Vite",
      image: "assets/screenshots/hotel-management.svg",
      imageAlt: "Illustrated preview for the Hotel Management System",
      preview: "",
      desc: "The supplied project folder currently contains a React/Vite starter with a counter and template links. It is the foundation for a planned MERN hotel system; no hotel workflows, API or database are implemented yet.",
      points: [
        "Implemented: React component with state-driven counter",
        "Implemented: Vite development and build setup",
        "Planned, not implemented: hotel operations and MERN backend",
      ],
      backend: "Not implemented",
      database: "Not implemented",
    },
    fixnear: {
      title: "FIXNEAR",
      status: "Planned — not implemented",
      category: "fullstack",
      caption: "SERVICE MARKETPLACE / CONCEPT",
      tech: "Not selected",
      image: "assets/screenshots/fixnear.svg",
      imageAlt: "Illustrated preview for FIXNEAR",
      preview: "",
      desc: "FIXNEAR is a planned service marketplace. The verified GitHub repository currently contains only a README describing the idea; no application, API, database or deployment is implemented yet.",
      points: [
        "Verified: GitHub repository with the project README",
        "Planned: customer and provider discovery",
        "Planned: service requests and quotes",
        "Planned: provider profiles and reviews",
      ],
      backend: "Not configured",
      database: "Not configured",
    },
    "logix-360": {
      title: "LOGIX 360",
      status: "Planned — not implemented",
      category: "fullstack",
      caption: "LOGISTICS MANAGEMENT / CONCEPT",
      tech: "Not selected",
      image: "assets/screenshots/logix-360.svg",
      imageAlt: "Illustrated preview for LOGIX 360",
      preview: "",
      desc: "LOGIX 360 is listed as a logistics management concept. No implementation, backend or database integration was supplied, so it is shown only as a planned full-stack build.",
      points: [
        "Planned: shipment records and status tracking",
        "Planned: fleet and delivery coordination",
        "Planned: reporting dashboard",
      ],
      backend: "Not configured",
      database: "Not configured",
    },
  };

  const cards = [...document.querySelectorAll(".project-card")];

  cards.forEach((card) => {
    const id = card.dataset.project;
    if (!id || !PROJECTS[id]) return;

    const source = card.querySelector("[data-action='source']");
    const repoUrl = (cfg.repositories || {})[id];
    if (source && repoUrl) {
      source.href = repoUrl;
      source.hidden = false;
      source.setAttribute("aria-label", `View source code for ${PROJECTS[id].title}`);
    }

    const demo = card.querySelector("[data-action='demo']");
    const liveUrl = (cfg.liveDemos || {})[id];
    if (demo && liveUrl) {
      demo.href = liveUrl;
      demo.innerHTML = `Live demo <span aria-hidden="true">↗</span>`;
      demo.setAttribute("aria-label", `Open live demo for ${PROJECTS[id].title}`);
    }

    card.querySelector("[data-action='details']")?.addEventListener("click", () => openProject(card));
  });

  /* ── Project detail modal ─────────────────────────────────────────────── */

  const modal = document.getElementById("project-modal");
  const modalPanel = modal?.querySelector(".modal-panel");
  const modalFrame = document.getElementById("modal-frame");
  const modalImage = document.getElementById("modal-image");
  const modalOpen = document.getElementById("modal-open");
  const modalReload = document.getElementById("modal-reload");
  const modalDemo = document.getElementById("modal-demo");
  const modalSource = document.getElementById("modal-source");
  let activeCard = null;

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value || "";
  }

  function openProject(card) {
    if (!modal || !card) return;
    const id = card.dataset.project;
    const data = PROJECTS[id];
    if (!data) return;

    activeCard = card;
    setText("modal-index", `${String(cards.indexOf(card) + 1).padStart(2, "0")} / 08 — ${data.category === "demo" ? "Working demo" : "Full-stack build"}`);
    setText("modal-title", data.title);
    setText("modal-status", data.status);
    setText("modal-tech", data.tech);
    setText("modal-desc", data.desc);
    setText("modal-caption", data.caption);
    setText("modal-backend", data.backend);
    setText("modal-database", data.database);

    const points = document.getElementById("modal-points");
    if (points) {
      points.replaceChildren(
        ...data.points.map((point) => {
          const li = document.createElement("li");
          li.textContent = point;
          return li;
        })
      );
    }

    if (modalImage) {
      modalImage.src = data.image || "";
      modalImage.alt = data.imageAlt || `${data.title} preview`;
      modalImage.hidden = false;
    }

    if (modalFrame) {
      modalFrame.hidden = true;
      modalFrame.src = "about:blank";
    }

    if (data.preview) {
      if (modalFrame) {
        modalFrame.src = data.preview;
        modalFrame.hidden = false;
      }
      if (modalReload) modalReload.hidden = false;
      if (modalOpen) {
        modalOpen.href = (cfg.liveDemos || {})[id] || data.preview;
        modalOpen.hidden = false;
      }
    } else {
      if (modalReload) modalReload.hidden = true;
      if (modalOpen) modalOpen.hidden = true;
    }

    const liveUrl = (cfg.liveDemos || {})[id];
    const localDemo = data.preview;
    if (modalDemo) {
      if (liveUrl || localDemo) {
        modalDemo.href = liveUrl || localDemo;
        modalDemo.textContent = liveUrl ? "Live demo ↗" : "Open local demo ↗";
        modalDemo.hidden = false;
      } else {
        modalDemo.hidden = true;
      }
    }

    const repoUrl = (cfg.repositories || {})[id];
    if (modalSource) {
      if (repoUrl) {
        modalSource.href = repoUrl;
        modalSource.hidden = false;
      } else {
        modalSource.hidden = true;
      }
    }

    modal.hidden = false;
    document.body.classList.add("modal-open");
    modal.querySelector(".modal-close")?.focus();
  }

  function closeProject() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    if (modalFrame) modalFrame.src = "about:blank";
    if (modalImage) modalImage.src = "";
    document.body.classList.remove("modal-open");
    activeCard?.querySelector("[data-action='details']")?.focus();
    activeCard = null;
  }

  modalReload?.addEventListener("click", () => {
    if (modalFrame && modalFrame.src && modalFrame.src !== "about:blank") {
      modalFrame.src = modalFrame.src;
    }
  });

  modal?.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", closeProject));

  document.addEventListener("keydown", (event) => {
    if (!modal || modal.hidden) return;
    if (event.key === "Escape") {
      closeProject();
      return;
    }
    if (event.key === "Tab" && modalPanel) {
      const focusable = [...modalPanel.querySelectorAll("button:not([hidden]), a[href]:not([hidden])")];
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  document.getElementById("modal-next")?.addEventListener("click", () => {
    const visible = cards.filter((card) => !card.classList.contains("is-filtered"));
    if (!visible.length) return;
    const index = activeCard ? visible.indexOf(activeCard) : -1;
    openProject(visible[(index + 1) % visible.length]);
  });

  /* ── Project filters ──────────────────────────────────────────────────── */

  document.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const filter = chip.dataset.filter;
      document.querySelectorAll(".filter-chip").forEach((other) => {
        const active = other === chip;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-pressed", String(active));
      });
      cards.forEach((card) => {
        card.classList.toggle("is-filtered", filter !== "all" && card.dataset.category !== filter);
      });
    });
  });

  /* ── Scroll progress / back to top ────────────────────────────────────── */

  const progress = document.querySelector(".scroll-progress");
  const toTop = document.querySelector(".to-top");

  function updateScrollUI() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
    toTop?.classList.toggle("show", window.scrollY > 500);
  }

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  window.addEventListener("resize", updateScrollUI, { passive: true });
  updateScrollUI();

  toTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  });

  /* ── Copy email ───────────────────────────────────────────────────────── */

  const toast = document.getElementById("toast");
  let toastTimer;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  }

  async function copyText(value) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch (_) {
      const field = document.createElement("textarea");
      field.value = value;
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      let copied = false;
      try {
        copied = document.execCommand("copy");
      } catch (_) {
        copied = false;
      }
      field.remove();
      return copied;
    }
  }

  document.querySelectorAll(".copy-btn").forEach((button) => {
    button.addEventListener("click", async () => {
      const copied = await copyText(button.dataset.copy || "");
      showToast(copied ? "Copied to clipboard" : "Copy failed — please select manually");
    });
  });

  /* ── Contact form ─────────────────────────────────────────────────────── */

  const contactForm = document.getElementById("contactForm");
  const formMsg = document.getElementById("formMsg");
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setFieldError(field, message) {
    if (!field) return;
    if (message) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
  }

  function setFormMessage(text, type) {
    if (!formMsg) return;
    formMsg.textContent = text;
    formMsg.classList.toggle("error", type === "error");
    formMsg.classList.toggle("success", type === "success");
  }

  contactForm?.addEventListener("input", (event) => {
    setFieldError(event.target, "");
    if (formMsg && formMsg.textContent) setFormMessage("", "");
  });

  contactForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const fields = {
      name: document.getElementById("cfName"),
      email: document.getElementById("cfEmail"),
      subject: document.getElementById("cfSubject"),
      message: document.getElementById("cfMessage"),
    };
    const values = Object.fromEntries(
      Object.entries(fields).map(([key, field]) => [key, (field?.value || "").trim()])
    );

    const errors = {
      name: values.name.length < 2 ? "Please enter your name (2+ characters)." : "",
      email: emailPattern.test(values.email) ? "" : "Enter a valid email address.",
      subject: values.subject.length < 3 ? "Add a short subject (3+ characters)." : "",
      message: values.message.length < 10 ? "Write at least 10 characters." : "",
    };

    Object.entries(fields).forEach(([key, field]) => setFieldError(field, errors[key]));

    if (Object.values(errors).some(Boolean)) {
      setFormMessage(Object.values(errors).find(Boolean), "error");
      Object.entries(fields).find(([key]) => errors[key])?.[1]?.focus();
      return;
    }

    const endpoint = (cfg.contact || {}).endpoint;
    if (endpoint) {
      setFormMessage("Sending your message…", "success");
      try {
        const response = await fetch(endpoint, {
          method: (cfg.contact && cfg.contact.method) || "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(values),
        });
        if (!response.ok) throw new Error(`Request failed: ${response.status}`);
        setFormMessage("Your message was sent successfully.", "success");
        contactForm.reset();
      } catch (_) {
        setFormMessage("Could not send right now. Please email me directly instead.", "error");
      }
      return;
    }

    const to = (cfg.identity && cfg.identity.email) || "abd7llah22@gmail.com";
    const subject = encodeURIComponent(`${values.subject} — ${values.name}`);
    const body = encodeURIComponent(`${values.message}\n\nFrom: ${values.name}\nEmail: ${values.email}`);
    setFormMessage("Opening your email app with the message filled in. It is not sent until you press Send there.", "success");
    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
  });

  /* ── Footer year ──────────────────────────────────────────────────────── */

  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ── Intro loader ─────────────────────────────────────────────────────── */

  const loader = document.getElementById("loader");
  function finishLoading() {
    if (!loader || loader.classList.contains("done")) return;
    loader.classList.add("done");
    document.body.classList.remove("js");
  }

  if (loader) {
    if (prefersReducedMotion) {
      finishLoading();
    } else {
      const started = Date.now();
      const reveal = () => setTimeout(finishLoading, Math.max(0, 650 - (Date.now() - started)));
      if (document.readyState === "complete") reveal();
      else window.addEventListener("load", reveal, { once: true });
      setTimeout(finishLoading, 1800);
    }
  }

  /* ── Typed role line ──────────────────────────────────────────────────── */

  const typed = document.getElementById("typed");
  if (typed) {
    const roles = [
      "Full Stack Web Developer",
      "React Developer",
      "JavaScript Developer",
      "PHP / Laravel Developer",
    ];
    if (prefersReducedMotion) {
      typed.textContent = roles[0];
    } else {
      let roleIndex = 0;
      let charIndex = 0;
      let deleting = false;
      const type = () => {
        const word = roles[roleIndex];
        typed.textContent = word.slice(0, charIndex);
        if (!deleting && charIndex < word.length) {
          charIndex += 1;
          setTimeout(type, 70);
        } else if (!deleting) {
          deleting = true;
          setTimeout(type, 1400);
        } else if (charIndex > 0) {
          charIndex -= 1;
          setTimeout(type, 35);
        } else {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          setTimeout(type, 300);
        }
      };
      setTimeout(type, 500);
    }
  }

  /* ── Hero glow + portrait parallax ───────────────────────────────────── */

  const hero = document.getElementById("home");
  const portrait = document.querySelector(".portrait-frame");

  if (hero && !prefersReducedMotion && window.matchMedia("(hover: hover)").matches) {
    hero.addEventListener("mousemove", (event) => {
      const rect = hero.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      hero.style.setProperty("--cx", `${x}px`);
      hero.style.setProperty("--cy", `${y}px`);
      if (portrait) {
        portrait.style.setProperty("--px", `${(x / rect.width - 0.5) * -18}px`);
        portrait.style.setProperty("--py", `${(y / rect.height - 0.5) * -18}px`);
      }
    });
    hero.addEventListener("mouseleave", () => {
      if (portrait) {
        portrait.style.setProperty("--px", "0px");
        portrait.style.setProperty("--py", "0px");
      }
    });
  }

  /* ── Animated counters ────────────────────────────────────────────────── */

  function runCounter(element) {
    const target = Number(element.dataset.n || 0);
    const suffix = element.dataset.s || "";
    if (prefersReducedMotion) {
      element.textContent = `${target}${suffix}`;
      return;
    }
    let current = 0;
    const step = Math.max(1, Math.ceil(target / 35));
    const timer = setInterval(() => {
      current = Math.min(target, current + step);
      element.textContent = `${current}${suffix}`;
      if (current >= target) clearInterval(timer);
    }, 28);
  }

  const counters = [...document.querySelectorAll("[data-n]")];
  if ("IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          runCounter(entry.target);
          counterObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach((element) => counterObserver.observe(element));
  } else {
    counters.forEach(runCounter);
  }

  /* ── Staggered reveal for grids ───────────────────────────────────────── */

  document.querySelectorAll(".project-grid, .stats .shell").forEach((group) => {
    [...group.children].forEach((child, index) => {
      child.style.transitionDelay = `${Math.min(index * 55, 330)}ms`;
      child.addEventListener("transitionend", () => {
        child.style.transitionDelay = "";
      }, { once: true });
    });
  });
})();
