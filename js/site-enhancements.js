(() => {
  const BRAND_NAME = "ExamGyan";

  function updateBranding() {
    document.querySelectorAll(".logo span").forEach((el) => {
      el.textContent = "Gyan";
    });

    if (
      typeof document.title === "string" &&
      document.title.includes("Exam Gyan")
    ) {
      document.title = document.title.replace(/Exam Gyan/g, BRAND_NAME);
    }
  }

  function setupScrollProgress() {
    if (document.querySelector(".scroll-progress")) return;

    const progress = document.createElement("div");
    progress.className = "scroll-progress";
    document.body.appendChild(progress);

    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? window.scrollY / max : 0;
      progress.style.transform = `scaleX(${Math.min(Math.max(ratio, 0), 1)})`;
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
  }

  function setupSkipLink() {
    const main = document.querySelector("main");
    if (!main || document.querySelector(".skip-link")) return;

    if (!main.id) {
      main.id = "main-content";
    }

    const link = document.createElement("a");
    link.className = "skip-link";
    link.href = `#${main.id}`;
    link.textContent = "Skip to main content";
    document.body.insertBefore(link, document.body.firstChild);
  }

  function setupNavEnhancements() {
    const nav = document.querySelector(".nav");
    const navInner = document.querySelector(".nav-inner");
    const navLinks = navInner ? navInner.querySelector(".nav-links") : null;
    if (!nav || !navInner || !navLinks) return;

    if (!navLinks.id) {
      navLinks.id = "primary-navigation";
    }
    navLinks.setAttribute("aria-label", "Primary navigation");

    const onScroll = () => {
      nav.classList.toggle("scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    if (!navInner.querySelector(".nav-toggle")) {
      const toggleBtn = document.createElement("button");
      toggleBtn.className = "nav-toggle";
      toggleBtn.type = "button";
      toggleBtn.setAttribute("aria-label", "Toggle navigation menu");
      toggleBtn.setAttribute("aria-controls", navLinks.id);
      toggleBtn.setAttribute("aria-expanded", "false");
      toggleBtn.innerHTML = "<span></span><span></span><span></span>";
      navInner.appendChild(toggleBtn);

      const setOpenState = (isOpen) => {
        navInner.classList.toggle("nav-open", isOpen);
        toggleBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
      };

      toggleBtn.addEventListener("click", () => {
        const nextState = !navInner.classList.contains("nav-open");
        setOpenState(nextState);
      });

      navLinks.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => setOpenState(false));
      });

      document.addEventListener("click", (event) => {
        if (!navInner.contains(event.target)) {
          setOpenState(false);
        }
      });

      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          setOpenState(false);
        }
      });
    }
  }

  function setupRevealAnimations() {
    const selectors = [
      ".section",
      ".exam-card",
      ".quiz-card",
      ".quiz-panel",
      ".quiz-output",
      ".analysis-panel",
      ".analysis-card",
      ".analysis-chart-wrap",
      ".filters",
      ".detail-hero",
      ".detail-content",
      ".terms-section",
      ".terms-toc",
      ".home-hero",
      ".jobs-hero",
      ".study-hero",
      ".profile-hero",
      ".profile-card",
      ".login-box",
      ".signup-box",
      ".terms-acceptance-container",
      ".empty-state",
      ".job-card",
      ".study-card",
      ".paper-card",
      ".lecture-card",
      ".step-card",
      ".guide-card",
      ".feature-card",
      ".stat-item",
      ".activity-item"
    ];

    const nodes = document.querySelectorAll(selectors.join(","));
    if (!nodes.length) return;

    nodes.forEach((node) => node.classList.add("reveal-item"));

    if (typeof IntersectionObserver !== "function") {
      nodes.forEach((node) => node.classList.add("in-view"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px",
      },
    );

    nodes.forEach((node) => observer.observe(node));

    setTimeout(() => {
      nodes.forEach((node) => node.classList.add("in-view"));
    }, 700);
  }

  function setupBackToTop() {
    if (document.querySelector(".back-to-top")) return;

    const btn = document.createElement("button");
    btn.className = "back-to-top";
    btn.type = "button";
    btn.setAttribute("aria-label", "Back to top");
    btn.textContent = "Top";
    document.body.appendChild(btn);

    btn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    const toggleVisibility = () => {
      btn.classList.toggle("visible", window.scrollY > 380);
    };
    toggleVisibility();
    window.addEventListener("scroll", toggleVisibility, { passive: true });
  }

  function setupHeroMetrics() {
    const heroContainer = document.querySelector(".hero .container");
    if (!heroContainer || heroContainer.querySelector(".hero-metrics")) return;

    const metrics = [
      { value: "60+", label: "Global Exams" },
      { value: "24x7", label: "Quiz Practice" },
      { value: "Smart", label: "Syllabus Sync" },
      { value: "1 Tap", label: "Official Links" },
    ];

    const wrap = document.createElement("div");
    wrap.className = "hero-metrics";
    wrap.innerHTML = metrics
      .map(
        (item) =>
          `<div class="hero-metric"><strong>${item.value}</strong><span>${item.label}</span></div>`,
      )
      .join("");

    const cta = heroContainer.querySelector(".hero-cta");
    if (cta && cta.parentNode === heroContainer) {
      cta.insertAdjacentElement("afterend", wrap);
      return;
    }

    heroContainer.appendChild(wrap);
  }

  function setupCardSpotlight() {
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const selector =
      ".exam-card, .quiz-card, .quiz-panel, .analysis-panel, .analysis-card, .job-card, .study-card, .paper-card, .lecture-card, .step-card, .guide-card, .feature-card";
    const bind = (node) => {
      if (!node || node.dataset.spotlightBound === "1") return;
      node.dataset.spotlightBound = "1";

      node.addEventListener(
        "mousemove",
        (event) => {
          const rect = node.getBoundingClientRect();
          const x = ((event.clientX - rect.left) / rect.width) * 100;
          const y = ((event.clientY - rect.top) / rect.height) * 100;
          node.style.setProperty("--pointer-x", `${x.toFixed(2)}%`);
          node.style.setProperty("--pointer-y", `${y.toFixed(2)}%`);
        },
        { passive: true },
      );

      node.addEventListener("mouseleave", () => {
        node.style.removeProperty("--pointer-x");
        node.style.removeProperty("--pointer-y");
      });
    };

    const bindAll = () => {
      document.querySelectorAll(selector).forEach(bind);
    };

    bindAll();
    const observer = new MutationObserver(() => bindAll());
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function setupPointerAura() {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (document.querySelector(".pointer-aura")) return;

    const aura = document.createElement("div");
    aura.className = "pointer-aura";
    document.body.appendChild(aura);

    let mouseX = 0;
    let mouseY = 0;
    let auraX = 0;
    let auraY = 0;

    const animate = () => {
      auraX += (mouseX - auraX) * 0.14;
      auraY += (mouseY - auraY) * 0.14;
      aura.style.left = `${auraX}px`;
      aura.style.top = `${auraY}px`;
      requestAnimationFrame(animate);
    };

    document.addEventListener(
      "mousemove",
      (event) => {
        mouseX = event.clientX;
        mouseY = event.clientY;
        aura.classList.add("active");
      },
      { passive: true },
    );

    document.addEventListener("mouseleave", () => {
      aura.classList.remove("active");
    });

    requestAnimationFrame(animate);
  }

  function run() {
    updateBranding();
    setupScrollProgress();
    setupSkipLink();
    setupNavEnhancements();
    setupRevealAnimations();
    setupHeroMetrics();
    setupCardSpotlight();
    setupBackToTop();
    setupPointerAura();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }
})();
