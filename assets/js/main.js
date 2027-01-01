(() => {
  "use strict";

  const STORAGE_KEY = "hhh-theme";

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const btn = document.getElementById("theme-toggle");
    if (btn) {
      const next = theme === "dark" ? "light" : "dark";
      btn.setAttribute("aria-label", `Switch to ${next} theme`);
      btn.setAttribute("title", `Switch to ${next} theme`);
    }
  }

  function initThemeToggle() {
    const current = document.documentElement.getAttribute("data-theme") || "light";
    applyTheme(current);
    const btn = document.getElementById("theme-toggle");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme") || "light";
      const next = cur === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch (_) {
        /* ignore storage restrictions */
      }
    });
  }

  function initPublicationFilters() {
    const buttons = document.querySelectorAll(".filter-btn[data-filter]");
    const items = document.querySelectorAll(".pub-item");
    if (!buttons.length || !items.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter");
        buttons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });

        items.forEach((item) => {
          const role = item.getAttribute("data-role") || "";
          const hasCode = item.getAttribute("data-code") === "true";
          let show = true;
          if (filter === "first") show = role === "first";
          else if (filter === "co-first") show = role === "co-first";
          else if (filter === "co-author") show = role === "co-author";
          else if (filter === "code") show = hasCode;
          item.hidden = !show;
        });
      });
    });
  }

  function initBibtexDrawers() {
    document.querySelectorAll(".bibtex-toggle[data-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const drawer = document.getElementById(btn.getAttribute("data-target"));
        if (!drawer) return;
        const willOpen = drawer.hidden;
        drawer.hidden = !willOpen;
        btn.setAttribute("aria-expanded", String(willOpen));
      });
    });

    document.querySelectorAll(".copy-btn[data-copy]").forEach((btn) => {
      const orig = btn.textContent;
      let resetTimer;
      btn.addEventListener("click", async () => {
        const pre = document.getElementById(btn.getAttribute("data-copy"));
        if (!pre) return;
        const text = pre.textContent.trim();
        let copied = false;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          try {
            await navigator.clipboard.writeText(text);
            copied = true;
          } catch (_) {
            copied = false;
          }
        }
        if (!copied) {
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          try {
            copied = Boolean(document.execCommand("copy"));
          } catch (_) {
            copied = false;
          }
          document.body.removeChild(ta);
        }
        clearTimeout(resetTimer);
        btn.textContent = copied ? "Copied" : "Copy failed";
        resetTimer = setTimeout(() => {
          btn.textContent = orig;
        }, 1600);
      });
    });
  }

  function initPrintButton() {
    const btn = document.getElementById("print-cv-btn");
    if (!btn) return;
    btn.addEventListener("click", () => window.print());
  }

  function initScrollSpy() {
    const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
    if (!navLinks.length) return;
    const sections = navLinks
      .map((a) => ({ link: a, el: document.querySelector(a.getAttribute("href")) }))
      .filter((x) => x.el);
    if (!sections.length) return;

    function updateActive() {
      const y = window.scrollY + 120;
      let active = sections[0];
      for (const s of sections) {
        if (s.el.offsetTop <= y) active = s;
      }
      navLinks.forEach((a) => a.classList.toggle("active", a === active.link));
    }

    window.addEventListener("scroll", updateActive, { passive: true });
    updateActive();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initThemeToggle();
    initPublicationFilters();
    initBibtexDrawers();
    initPrintButton();
    initScrollSpy();
  });
})();
