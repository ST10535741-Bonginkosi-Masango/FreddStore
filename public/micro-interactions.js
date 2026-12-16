(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Mobile navigation opens from the side of its trigger, not from a fixed corner.
  const menuButton = document.querySelector("[data-menu-toggle]");
  const nav = document.querySelector("[data-site-nav]");
  function closeMenu() {
    if (!menuButton || !nav) return;
    menuButton.setAttribute("aria-expanded", "false");
    nav.dataset.open = "false";
  }
  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const opening = menuButton.getAttribute("aria-expanded") !== "true";
      if (opening) {
        const rect = menuButton.getBoundingClientRect();
        nav.style.setProperty("--menu-origin-x", rect.left + rect.width / 2 < window.innerWidth / 2 ? "left" : "right");
      }
      menuButton.setAttribute("aria-expanded", String(opening));
      nav.dataset.open = String(opening);
    });
    document.addEventListener("click", event => {
      if (!nav.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
    });
    document.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(); });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
  }

  // Search expands from its trigger and sends the query to the collection page.
  const searchButton = document.querySelector("[data-search-toggle]");
  const searchPanel = document.querySelector("[data-header-search]");
  const searchInput = document.querySelector("#header-search-input");
  if (searchButton && searchPanel) {
    searchButton.addEventListener("click", () => {
      const opening = searchButton.getAttribute("aria-expanded") !== "true";
      searchButton.setAttribute("aria-expanded", String(opening));
      searchPanel.hidden = !opening;
      if (opening) searchInput?.focus();
    });
    document.addEventListener("click", event => {
      if (!searchPanel.contains(event.target) && !searchButton.contains(event.target)) {
        searchPanel.hidden = true;
        searchButton.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        searchPanel.hidden = true;
        searchButton.setAttribute("aria-expanded", "false");
        searchButton.focus();
      }
    });
  }

  // The active navigation pill glides to the focused or hovered item.
  const glider = nav?.querySelector("[data-nav-glider]");
  const navLinks = nav ? Array.from(nav.querySelectorAll("a")) : [];
  const activeLink = navLinks.find(link => {
    const target = new URL(link.href, location.origin).pathname.replace(/\/$/, "") || "/";
    const current = location.pathname.replace(/\/$/, "") || "/";
    return target === current || (target !== "/" && current.startsWith(target + "/"));
  });
  function moveGlider(link) {
    if (!glider || !nav || !link || reducedMotion) return;
    const navRect = nav.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    glider.style.width = linkRect.width + "px";
    glider.style.transform = "translateX(" + (linkRect.left - navRect.left) + "px)";
    glider.style.opacity = "1";
  }
  if (activeLink) requestAnimationFrame(() => moveGlider(activeLink));
  navLinks.forEach(link => {
    link.addEventListener("pointerenter", () => moveGlider(link));
    link.addEventListener("focus", () => moveGlider(link));
  });
  nav?.addEventListener("pointerleave", () => moveGlider(activeLink));

  // A subtle magnetic pull follows the pointer without hijacking click targets.
  if (finePointer && !reducedMotion) {
    document.querySelectorAll(".magnetic").forEach(element => {
      element.addEventListener("pointermove", event => {
        const rect = element.getBoundingClientRect();
        const x = (event.clientX - rect.left - rect.width / 2) / rect.width;
        const y = (event.clientY - rect.top - rect.height / 2) / rect.height;
        element.style.setProperty("--mag-x", (x * 5).toFixed(1) + "px");
        element.style.setProperty("--mag-y", (y * 4).toFixed(1) + "px");
      });
      element.addEventListener("pointerleave", () => {
        element.style.setProperty("--mag-x", "0px");
        element.style.setProperty("--mag-y", "0px");
      });
    });
  }

  // Card tilt is damped by pointer velocity and disabled for touch/reduced motion.
  if (finePointer && !reducedMotion) {
    document.querySelectorAll("[data-tilt]").forEach(card => {
      let lastX = 0, lastY = 0, lastTime = 0;
      card.addEventListener("pointermove", event => {
        const rect = card.getBoundingClientRect();
        const now = performance.now();
        const dx = lastTime ? event.clientX - lastX : 0;
        const dy = lastTime ? event.clientY - lastY : 0;
        const speed = Math.min(1, (Math.abs(dx) + Math.abs(dy)) / 42);
        const nx = (event.clientX - rect.left) / rect.width - .5;
        const ny = (event.clientY - rect.top) / rect.height - .5;
        const tiltY = nx * 5 + Math.sign(dx) * speed * 1.2;
        const tiltX = -ny * 4 - Math.sign(dy) * speed * .8;
        card.style.transform = "perspective(900px) rotateX(" + tiltX.toFixed(2) + "deg) rotateY(" + tiltY.toFixed(2) + "deg) translateY(-3px)";
        lastX = event.clientX; lastY = event.clientY; lastTime = now;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
        lastTime = 0;
      });
    });
  }

  // Favourite hearts squash and spring back; saved choices persist on this device.
  let favourites = [];
  try { const stored = JSON.parse(localStorage.getItem("freddstore:favourites") || "[]"); favourites = Array.isArray(stored) ? stored : []; } catch (_) { favourites = []; }
  document.querySelectorAll("[data-favorite]").forEach(button => {
    const slug = button.dataset.favorite;
    const saved = favourites.includes(slug);
    button.setAttribute("aria-pressed", String(saved));
    button.setAttribute("aria-label", (saved ? "Remove " : "Save ") + (button.dataset.favoriteLabel || slug));
    button.addEventListener("click", () => {
      const isSaved = button.getAttribute("aria-pressed") === "true";
      favourites = isSaved ? favourites.filter(item => item !== slug) : [...favourites, slug];
      try { localStorage.setItem("freddstore:favourites", JSON.stringify(favourites)); } catch (_) {}
      button.setAttribute("aria-pressed", String(!isSaved));
      button.setAttribute("aria-label", (isSaved ? "Save " : "Remove ") + (button.dataset.favoriteLabel || slug));
    });
  });

  // Collection search supports both the expanded header search and the page field.
  const collectionSearch = document.querySelector("[data-product-search]");
  const cards = Array.from(document.querySelectorAll("[data-product-card]"));
  if (collectionSearch && cards.length) {
    const params = new URLSearchParams(location.search);
    collectionSearch.value = params.get("q") || "";
    const status = document.querySelector("[data-search-status]");
    const empty = document.querySelector("[data-search-empty]");
    const filter = () => {
      const query = collectionSearch.value.trim().toLocaleLowerCase();
      let visible = 0;
      cards.forEach(card => {
        const match = (card.dataset.searchText || "").toLocaleLowerCase().includes(query);
        card.hidden = !match;
        if (match) visible += 1;
      });
      if (status) status.textContent = query ? visible + " product" + (visible === 1 ? "" : "s") + " found" : cards.length + " products available";
      if (empty) empty.hidden = visible > 0;
    };
    collectionSearch.addEventListener("input", filter);
    filter();
  }
})();
