(() => {
  "use strict";

  const root = document.documentElement;
  const themeButton = document.querySelector(".theme-toggle");
  const menuButton = document.querySelector(".menu-toggle");
  const mobileMenu = document.querySelector(".mobile-menu");
  const header = document.querySelector(".site-header");
  const year = document.querySelector("#year");

  function applyTheme(theme) {
    root.dataset.theme = theme;
    localStorage.setItem("lw-theme", theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      "content",
      theme === "dark" ? "#080810" : "#fbfbfe"
    );
    if (themeButton) {
      themeButton.setAttribute(
        "aria-label",
        theme === "dark" ? "Включить светлую тему" : "Включить тёмную тему"
      );
    }
  }

  if (!localStorage.getItem("lw-theme")) {
    const systemDark = matchMedia("(prefers-color-scheme: dark)");
    applyTheme(systemDark.matches ? "dark" : "light");
    systemDark.addEventListener?.("change", (event) => {
      if (!localStorage.getItem("lw-theme")) {
        applyTheme(event.matches ? "dark" : "light");
      }
    });
  }

  themeButton?.addEventListener("click", () => {
    applyTheme(root.dataset.theme === "dark" ? "light" : "dark");
  });

  function closeMenu() {
    document.body.classList.remove("menu-open");
    mobileMenu?.setAttribute("hidden", "");
    menuButton?.setAttribute("aria-expanded", "false");
    menuButton?.setAttribute("aria-label", "Открыть меню");
  }

  menuButton?.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    if (isOpen) {
      closeMenu();
      return;
    }
    document.body.classList.add("menu-open");
    mobileMenu?.removeAttribute("hidden");
    menuButton.setAttribute("aria-expanded", "true");
    menuButton.setAttribute("aria-label", "Закрыть меню");
  });

  mobileMenu?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  function updateHeader() {
    header?.classList.toggle("is-scrolled", window.scrollY > 12);
  }
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  // DEMO: original / translated preview. This is a local UI demonstration,
  // not a network translation.
  const demoButtons = document.querySelectorAll("[data-demo-mode]");
  const demoNodes = document.querySelectorAll("[data-original][data-translated]");

  function setDemoMode(mode) {
    demoButtons.forEach((button) => {
      button.classList.toggle("is-active", button.dataset.demoMode === mode);
      button.setAttribute("aria-pressed", button.dataset.demoMode === mode ? "true" : "false");
    });
    demoNodes.forEach((node) => {
      const value = mode === "original" ? node.dataset.original : node.dataset.translated;
      if (value) node.textContent = value;
    });
  }

  demoButtons.forEach((button) => {
    button.setAttribute(
      "aria-pressed",
      button.classList.contains("is-active") ? "true" : "false"
    );
    button.addEventListener("click", () => setDemoMode(button.dataset.demoMode));
  });

  if (year) year.textContent = new Date().getFullYear();
})();
