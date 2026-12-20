(() => {
  "use strict";

  const navShell = document.getElementById("nav-shell");
  const scrollBar = document.getElementById("scroll-progress");
  let scrollTick = false;

  function onScroll() {
    if (scrollTick) return;
    scrollTick = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (scrollBar) {
        scrollBar.style.transform = `scaleX(${Math.min(1, Math.max(0, y / max))})`;
      }
      if (navShell) {
        navShell.classList.toggle("is-scrolled", y > 28);
      }
      scrollTick = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const navLinksWrap = document.getElementById("nav-links");
  const navPill = document.getElementById("nav-pill");
  const pillItems = navLinksWrap ? Array.from(navLinksWrap.querySelectorAll("[data-pill-item]")) : [];
  let currentNav = pillItems.find((el) => el.classList.contains("is-active")) || pillItems[0] || null;

  function movePill(el) {
    if (!navPill || !navLinksWrap || !el) return;
    const wrapRect = navLinksWrap.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    if (!wrapRect.width || !elRect.width) return;
    navPill.style.width = `${elRect.width}px`;
    navPill.style.transform = `translateX(${elRect.left - wrapRect.left}px)`;
    navPill.style.opacity = "1";
  }

  function setActiveNav(el) {
    currentNav = el;
    pillItems.forEach((item) => item.classList.toggle("is-active", item === el));
    movePill(el);
  }

  pillItems.forEach((item) => {
    item.addEventListener("mouseenter", () => movePill(item));
    item.addEventListener("focus", () => movePill(item));
    item.addEventListener("click", () => {
      if (item.tagName === "A") setActiveNav(item);
    });
  });

  navLinksWrap?.addEventListener("mouseleave", () => movePill(currentNav));
  window.addEventListener("resize", () => movePill(currentNav), { passive: true });
  requestAnimationFrame(() => movePill(currentNav));

  const sectionItems = pillItems.filter((el) => el.dataset.nav);
  const sections = sectionItems.map((el) => document.getElementById(el.dataset.nav)).filter(Boolean);
  if (sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        const match = sectionItems.find((el) => el.dataset.nav === visible.target.id);
        if (match && match !== currentNav) setActiveNav(match);
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: [0.15, 0.4, 0.7] }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }

  // Click-only dropdown keeps desktop, tablet, and touch behavior predictable.
  const ddWrap = document.getElementById("nav-dd-wrap");
  const ddTrigger = document.getElementById("nav-dd-trigger");
  const ddMenu = document.getElementById("nav-dd-menu");

  function setDropdown(open) {
    if (!ddTrigger || !ddMenu) return;
    ddTrigger.setAttribute("aria-expanded", String(open));
    ddMenu.classList.toggle("is-open", open);
  }

  ddTrigger?.addEventListener("click", (e) => {
    e.stopPropagation();
    setDropdown(ddTrigger.getAttribute("aria-expanded") !== "true");
  });

  ddTrigger?.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setDropdown(true);
      ddMenu?.querySelector("a")?.focus();
    }
  });

  ddMenu?.addEventListener("keydown", (e) => {
    const items = Array.from(ddMenu.querySelectorAll("a"));
    const idx = items.indexOf(document.activeElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      items[(idx + 1) % items.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      items[(idx - 1 + items.length) % items.length]?.focus();
    }
  });

  document.addEventListener("click", (e) => {
    if (ddWrap && !ddWrap.contains(e.target)) setDropdown(false);
  });

  function toggleAccordion(btn, panel, host) {
    const opening = btn.getAttribute("aria-expanded") !== "true";
    btn.setAttribute("aria-expanded", String(opening));
    panel.classList.toggle("is-open", opening);
    host?.classList.toggle("is-open", opening);
    panel.style.maxHeight = opening ? `${panel.scrollHeight}px` : "0px";
  }

  const sheetAccBtn = document.getElementById("sheet-acc-btn");
  const sheetAccPanel = document.getElementById("sheet-acc-panel");
  sheetAccBtn?.addEventListener("click", () => {
    if (sheetAccPanel) toggleAccordion(sheetAccBtn, sheetAccPanel);
  });

  document.querySelectorAll(".faq-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const panel = document.getElementById(btn.getAttribute("aria-controls") || "");
      if (panel) toggleAccordion(btn, panel, btn.closest(".faq-item"));
    });
  });

  const burger = document.getElementById("nav-burger");
  const sheet = document.getElementById("mobile-sheet");
  const sheetClose = document.getElementById("sheet-close");
  const sheetBackdrop = document.getElementById("sheet-backdrop");

  function setSheetOpen(open, restoreFocus = true) {
    if (!sheet || !burger) return;
    sheet.hidden = !open;
    burger.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      sheetClose?.focus();
    } else if (restoreFocus) {
      burger.focus();
    }
  }

  burger?.addEventListener("click", () => setSheetOpen(true));
  sheetClose?.addEventListener("click", () => setSheetOpen(false));
  sheetBackdrop?.addEventListener("click", () => setSheetOpen(false));
  // Skip restoring focus on anchor navigation so scroll isn't pulled back to the header.
  sheet?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setSheetOpen(false, false)));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setDropdown(false);
      if (sheet && !sheet.hidden) setSheetOpen(false);
    }
  });

  const revealEls = document.querySelectorAll(".reveal");
  const meters = document.getElementById("quality-meters");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function animateMeterNumbers(container) {
    container.querySelectorAll("[data-count]").forEach((el, idx) => {
      const target = Number(el.getAttribute("data-count") || 0);
      if (prefersReduced || !target) {
        el.textContent = `${target}%`;
        return;
      }
      setTimeout(() => {
        const start = performance.now();
        function frame(now) {
          const p = Math.min(1, (now - start) / 900);
          el.textContent = `${Math.round(target * (1 - Math.pow(1 - p, 3)))}%`;
          if (p < 1) requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      }, idx * 90);
    });
  }

  const revObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        if (entry.target === meters) animateMeterNumbers(meters);
        revObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.14 }
  );
  revealEls.forEach((el) => revObserver.observe(el));
  if (meters) revObserver.observe(meters);

  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".spotlight-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });
  }

  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-open");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-open"), 2200);
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy") || "";
      const label = btn.getAttribute("data-label") || "Value";
      try {
        await navigator.clipboard.writeText(value);
        showToast(`${label} copied: ${value}`);
      } catch {
        // Fallback for WebViews and plain-HTTP contexts where Clipboard API is blocked.
        const ta = document.createElement("textarea");
        ta.value = value;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        let ok = false;
        try {
          ok = document.execCommand("copy");
        } catch {
          ok = false;
        }
        document.body.removeChild(ta);
        showToast(ok ? `${label} copied: ${value}` : `Copy manually: ${value}`);
      }
    });
  });
})();
