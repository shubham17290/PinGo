/* =====================================================================
   ExplorarLust — client-side interactions
   ===================================================================== */
(() => {
  const FALLBACK_IMAGE =
    "https://images.unsplash.com/photo-1625505826533-5c80aca7d157?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80";

  /* ---------- Toast notifications ---------- */
  const toastStack = document.getElementById("toast-stack");
  function toast(message, icon = "fa-circle-check") {
    if (!toastStack || !message) return;
    const el = document.createElement("div");
    el.className = "toast-message";
    el.setAttribute("role", "status");
    const i = document.createElement("i");
    i.className = `fa-solid ${icon}`;
    i.setAttribute("aria-hidden", "true");
    const span = document.createElement("span");
    span.textContent = message;
    el.append(i, span);
    toastStack.append(el);
    setTimeout(() => {
      el.classList.add("leaving");
      setTimeout(() => el.remove(), 260);
    }, 2200);
  }

  /* ---------- Theme toggle ---------- */
  const THEME_KEY = "theme";
  const themeToggle = document.getElementById("theme-toggle");
  const themeMoon = document.getElementById("theme-moon");
  const themeSun = document.getElementById("theme-sun");

  function applyTheme(isDark) {
    // The stylesheet keys its dark palette on <html data-bs-theme>; body.dark
    // is kept in sync for any selectors that still use it.
    document.documentElement.dataset.bsTheme = isDark ? "dark" : "light";
    document.body.classList.toggle("dark", isDark);
    if (themeMoon) themeMoon.hidden = isDark;
    if (themeSun) themeSun.hidden = !isDark;
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(isDark));
      themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
      );
    }
  }

  const savedTheme = localStorage.getItem(THEME_KEY);
  const prefersDark =
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(savedTheme === "dark" || (!savedTheme && prefersDark));

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const isDark = document.documentElement.dataset.bsTheme !== "dark";
      applyTheme(isDark);
      try {
        localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
      } catch {}
    });
  }

  /* ---------- Active nav link ---------- */
  const path = window.location.pathname;
  document
    .querySelectorAll(".nav-links .nav-link, .navbar-nav .nav-link")
    .forEach((link) => {
      const href = link.getAttribute("href");
      let isActive = false;
      if (href === "/") isActive = path === "/";
      else if (href === "/listings/new") isActive = path === "/listings/new";
      else if (href === "/listings")
        isActive =
          path === "/listings" ||
          (path.startsWith("/listings/") && path !== "/listings/new");
      if (isActive) {
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
      }
    });

  /* ---------- Wishlist (localStorage) ---------- */
  const WISHLIST_KEY = "explorarlust-wishlist";
  function loadWishlist() {
    try {
      const v = JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]");
      return new Set(Array.isArray(v) ? v : []);
    } catch {
      return new Set();
    }
  }
  const wishlist = loadWishlist();
  document.querySelectorAll(".heart-btn[data-listing-id]").forEach((btn) => {
    const icon = btn.querySelector("i");
    const id = btn.dataset.listingId;
    const title = btn.dataset.listingTitle || "Listing";
    const apply = () => {
      const saved = wishlist.has(id);
      if (icon) {
        icon.classList.toggle("fa-solid", saved);
        icon.classList.toggle("fa-regular", !saved);
      }
      btn.classList.toggle("is-saved", saved);
      btn.setAttribute("aria-pressed", String(saved));
      btn.setAttribute(
        "aria-label",
        saved ? `Remove ${title} from wishlist` : `Save ${title} to wishlist`
      );
    };
    apply();
    btn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const saved = wishlist.has(id);
      if (saved) wishlist.delete(id);
      else wishlist.add(id);
      try {
        localStorage.setItem(WISHLIST_KEY, JSON.stringify([...wishlist]));
      } catch {}
      apply();
      toast(
        saved ? "Removed from wishlist" : "Saved to wishlist",
        saved ? "fa-heart-crack" : "fa-heart"
      );
    });
  });

  /* ---------- Image fallback ---------- */
  document
    .querySelectorAll(
      ".listing-media img, .gallery img, .hero-bg, .image-preview img"
    )
    .forEach((img) => {
      const useFallback = () => {
        if (img.dataset.fallbackApplied) return;
        img.dataset.fallbackApplied = "1";
        img.src = FALLBACK_IMAGE;
      };
      if (img.complete && img.naturalWidth === 0) useFallback();
      else img.addEventListener("error", useFallback, { once: true });
    });

  /* ---------- Listings: sort ---------- */
  const sortSelect = document.getElementById("sortSelect");
  const grid = document.getElementById("listingGrid");
  if (sortSelect && grid) {
    const items = Array.from(grid.querySelectorAll(".listing-item"));
    const original = items.slice();
    sortSelect.addEventListener("change", () => {
      const mode = sortSelect.value;
      let sorted = original.slice();
      if (mode === "price-asc")
        sorted.sort(
          (a, b) => Number(a.dataset.price) - Number(b.dataset.price)
        );
      else if (mode === "price-desc")
        sorted.sort(
          (a, b) => Number(b.dataset.price) - Number(a.dataset.price)
        );
      else if (mode === "title")
        sorted.sort((a, b) =>
          a.dataset.title.localeCompare(b.dataset.title, undefined, {
            sensitivity: "base"
          })
        );
      else
        sorted.sort(
          (a, b) => Number(a.dataset.index) - Number(b.dataset.index)
        );
      const frag = document.createDocumentFragment();
      sorted.forEach((el) => frag.appendChild(el));
      grid.appendChild(frag);
    });
  }

  /* ---------- Forms: character counters + image preview ---------- */
  document.querySelectorAll("[data-counter]").forEach((field) => {
    const counter = document.getElementById(field.dataset.counter);
    if (!counter) return;
    const max = Number(field.getAttribute("maxlength")) || 0;
    const update = () => {
      const len = field.value.length;
      counter.textContent = `${len}${max ? " / " + max : ""}`;
      counter.classList.toggle("is-over", !!max && len >= max);
    };
    update();
    field.addEventListener("input", update);
  });

  document.querySelectorAll("[data-preview]").forEach((input) => {
    const wrap = document.getElementById(input.dataset.preview);
    if (!wrap) return;
    const img = wrap.querySelector("img");
    const update = () => {
      const url = input.value.trim();
      if (!url) {
        wrap.classList.remove("is-visible");
        return;
      }
      img.onload = () => wrap.classList.add("is-visible");
      img.onerror = () => wrap.classList.remove("is-visible");
      img.src = url;
    };
    update();
    input.addEventListener("input", update);
  });

  /* ---------- Delete confirmation ---------- */
  document
    .querySelectorAll('form[action*="_method=DELETE"]')
    .forEach((form) => {
      form.addEventListener("submit", (event) => {
        if (!confirm("Delete this listing? This cannot be undone."))
          event.preventDefault();
      });
    });

  /* ---------- Back to top ---------- */
  const backToTop = document.getElementById("back-to-top");
  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
})();
