(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [
    ...root.querySelectorAll(selector),
  ];
  const state = { data: null, category: "Todos", query: "" };
  const root = document.documentElement;
  const themeButton = $("#themeToggle");
  const searchInput = $("#globalSearch");
  const nav = $("#mainNav");
  const toast = $("#toast");

  const escapeHTML = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (char) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[char],
    );
  const iconURL = (slug, color) =>
    !slug
      ? ""
      : /^favicon:/.test(slug)
        ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(slug.slice(8))}&sz=128`
        : /\.svg$/i.test(slug)
          ? slug
          : `https://cdn.simpleicons.org/${encodeURIComponent(slug)}/${String(color || "FFFFFF").replace("#", "")}`;
  const fallbackMark = (name) =>
    escapeHTML(
      name
        .split(/\s+/)
        .map((word) => word[0])
        .slice(0, 2)
        .join("")
        .toUpperCase(),
    );
  const brandImage = (item, className = "") =>
    item.icon
      ? `<img class="${className}" src="${iconURL(item.icon, item.color)}" alt="" loading="lazy" onerror="this.hidden=true;this.nextElementSibling.hidden=false"> <span class="fallback-mark" hidden>${fallbackMark(item.name)}</span>`
      : `<span class="fallback-mark">${fallbackMark(item.name)}</span>`;
  const cardLinkAttrs = (item) =>
    item.url
      ? `href="${escapeHTML(item.url)}" target="_blank" rel="noopener noreferrer"`
      : `href="#" data-unconfigured="true" aria-label="${escapeHTML(item.name)} — endereço será configurado"`;
  const searchable = (item) =>
    `${item.name} ${item.description || ""} ${item.category || ""}`
      .toLocaleLowerCase("pt-BR")
      .includes(state.query);

  function renderNavigation() {
    nav.innerHTML = state.data.navigation
      .map(
        (item) =>
          `<a href="#${escapeHTML(item.target)}" data-target="${escapeHTML(item.target)}">${escapeHTML(item.label)}</a>`,
      )
      .join("");
  }
  const arrowSVG = (down) =>
    down
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14m0 0-6-6m6 6 6-6"></path></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7m0 0H8m9 0v9"></path></svg>';
  const accentTitle = (name) => {
    const words = String(name).trim().split(/\s+/);
    const last = words.pop();
    return words.length
      ? `${escapeHTML(words.join(" "))} <em>${escapeHTML(last)}</em>`
      : escapeHTML(last);
  };
  function renderPinned() {
    $("#pinnedGrid").innerHTML = state.data.pinned
      .map((item) => {
        const isSection = item.kind === "section";
        const linkAttrs = isSection
          ? `href="${escapeHTML(item.url)}"`
          : item.url
            ? `href="${escapeHTML(item.url)}" target="_blank" rel="noopener noreferrer"`
            : `href="#" data-unconfigured="true" aria-label="${escapeHTML(item.name)} — endereço será configurado"`;
        const lead = isSection
          ? `<span class="pinned-eyebrow">${escapeHTML(item.eyebrow || "IR PARA")}</span>`
          : `<span class="logo-tile">${brandImage(item)}</span>`;
        const title = isSection
          ? accentTitle(item.name)
          : escapeHTML(item.name);
        return `<a class="pinned-card${isSection ? " pinned-section-link" : ""}" style="--brand:${escapeHTML(item.color)}" ${linkAttrs} data-searchable="${escapeHTML(`${item.name} ${item.description}`)}"><span class="pinned-top">${lead}<span class="pinned-arrow" aria-hidden="true">${arrowSVG(isSection)}</span></span><span class="pinned-copy"><strong>${title}</strong><span>${escapeHTML(item.description)}</span></span></a>`;
      })
      .join("");
  }
  function renderFilters() {
    const categories = ["Todos", ...state.data.categories];
    $("#categoryFilters").innerHTML = categories
      .map(
        (category) =>
          `<button class="filter-chip" type="button" data-category="${escapeHTML(category)}" aria-pressed="${state.category === category}">${escapeHTML(category)}</button>`,
      )
      .join("");
  }
  function renderCourses() {
    $("#courseGrid").innerHTML = state.data.courses
      .map(
        (item) =>
          `<a class="course-card${item.priority ? " priority" : ""}" style="--brand:${escapeHTML(item.color)}" ${cardLinkAttrs(item)} data-category="${escapeHTML(item.category)}" data-searchable="${escapeHTML(`${item.name} ${item.description} ${item.category}`)}"><div class="card-topline"><span class="course-category">${escapeHTML(item.category)}</span><span class="course-logo">${brandImage(item)}</span></div><div><h3 class="course-name">${escapeHTML(item.name)}</h3><p class="course-description">${escapeHTML(item.description)}</p></div><span class="course-open" aria-hidden="true">↗</span></a>`,
      )
      .join("");
  }
  function renderCompact(items, target, type) {
    $(target).innerHTML = items
      .map(
        (item) =>
          `<a class="compact-card" style="--brand:${escapeHTML(item.color)}" ${cardLinkAttrs(item)} data-searchable="${escapeHTML(`${item.name} ${item.description}`)}"><span class="compact-logo">${brandImage(item)}</span><span class="compact-copy"><strong>${escapeHTML(item.name)}</strong><span>${escapeHTML(item.description)}</span></span><span class="card-arrow" aria-hidden="true">↗</span></a>`,
      )
      .join("");
  }
  function applyFilters() {
    let courseMatches = 0;
    $$(".course-card").forEach((card) => {
      const categoryMatch =
        state.category === "Todos" || card.dataset.category === state.category;
      const searchMatch =
        !state.query ||
        searchable({
          name: card.querySelector(".course-name").textContent,
          description: card.querySelector(".course-description").textContent,
          category: card.dataset.category,
        });
      const visible = categoryMatch && searchMatch;
      card.hidden = !visible;
      if (visible) courseMatches++;
    });
    $("#courseEmpty").hidden = courseMatches !== 0;
    $("#filterResult").textContent =
      state.category === "Todos" && !state.query
        ? ""
        : `${courseMatches} ${courseMatches === 1 ? "resultado encontrado" : "resultados encontrados"}`;

    const groups = [
      { selector: "#pinnedGrid .pinned-card", empty: null },
      { selector: "#aiGrid .compact-card", empty: "#aiEmpty" },
      { selector: "#leisureGrid .compact-card", empty: "#leisureEmpty" },
    ];
    groups.forEach((group) => {
      let count = 0;
      $$(group.selector).forEach((card) => {
        const visible =
          !state.query ||
          card.dataset.searchable
            .toLocaleLowerCase("pt-BR")
            .includes(state.query);
        card.hidden = !visible;
        if (visible) count++;
      });
      if (group.empty) $(group.empty).hidden = count !== 0;
    });
    $("#pinnedGrid").closest(".section").hidden =
      !!state.query && !$("#pinnedGrid .pinned-card:not([hidden])");
    $("#genai").hidden =
      !!state.query && !$("#aiGrid .compact-card:not([hidden])");
    $("#lazer").hidden =
      !!state.query && !$("#leisureGrid .compact-card:not([hidden])");
    $("#cursos").hidden = !!state.query && courseMatches === 0;
    const totalVisible = $$(
      ".pinned-card:not([hidden]),.course-card:not([hidden]),#aiGrid .compact-card:not([hidden]),#leisureGrid .compact-card:not([hidden])",
    ).length;
    $("#globalEmpty").hidden = !state.query || totalVisible > 0;
  }
  function setTheme(theme) {
    root.dataset.theme = theme;
    localStorage.setItem("hub-theme", theme);
    const next = theme === "dark" ? "claro" : "escuro";
    themeButton.setAttribute("aria-label", `Alternar para tema ${next}`);
    themeButton.title = `Alternar para tema ${next}`;
  }
  function toggleTheme() {
    setTheme(root.dataset.theme === "dark" ? "light" : "dark");
  }
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(
      () => toast.classList.remove("show"),
      2300,
    );
  }
  function bindEvents() {
    themeButton.addEventListener("click", toggleTheme);
    $("#categoryFilters").addEventListener("click", (event) => {
      const button = event.target.closest("[data-category]");
      if (!button) return;
      state.category = button.dataset.category;
      $$(".filter-chip").forEach((chip) =>
        chip.setAttribute("aria-pressed", String(chip === button)),
      );
      applyFilters();
    });
    searchInput.addEventListener("input", () => {
      state.query = searchInput.value.trim().toLocaleLowerCase("pt-BR");
      applyFilters();
    });
    document.addEventListener("keydown", (event) => {
      if (
        event.key === "/" &&
        !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName) &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
      ) {
        event.preventDefault();
        searchInput.focus();
      }
      if (event.key === "Escape" && document.activeElement === searchInput) {
        searchInput.value = "";
        state.query = "";
        applyFilters();
        searchInput.blur();
      }
    });
    document.addEventListener("click", (event) => {
      const link = event.target.closest('[data-unconfigured="true"]');
      if (link) {
        event.preventDefault();
        showToast(
          'Endereço ainda não configurado. Edite o campo "url" em data.json.',
        );
      }
    });
    $("#mobileMenu").addEventListener("click", () => {
      const opened = nav.classList.toggle("open");
      $("#mobileMenu").setAttribute("aria-expanded", String(opened));
      $("#mobileMenu").setAttribute(
        "aria-label",
        opened ? "Fechar navegação" : "Abrir navegação",
      );
    });
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        nav.classList.remove("open");
        $("#mobileMenu").setAttribute("aria-expanded", "false");
      }
    });
  }
  // Mantém o skeleton até a página terminar de carregar (load + fontes), com limite de segurança
  function pageReady() {
    const loaded = new Promise((resolve) => {
      if (document.readyState === "complete") resolve();
      else window.addEventListener("load", resolve, { once: true });
    }).then(() => (document.fonts ? document.fonts.ready : null));
    const timeout = new Promise((resolve) => window.setTimeout(resolve, 8000));
    return Promise.race([loaded, timeout]);
  }
  async function init() {
    try {
      const response = await fetch("./data/data.json");
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      state.data = await response.json();
      await pageReady();
      document.title = state.data.site.title;
      $("#heroTitle").innerHTML = state.data.site.headline;
      $("#heroDescription").textContent = state.data.site.description;
      $("#footerText").textContent = state.data.site.footer;
      renderNavigation();
      renderPinned();
      renderFilters();
      renderCourses();
      renderCompact(state.data.ai, "#aiGrid", "ai");
      renderCompact(state.data.leisure, "#leisureGrid", "leisure");
      const savedTheme = localStorage.getItem("hub-theme");
      setTheme(
        savedTheme === "light" || savedTheme === "dark" ? savedTheme : "dark",
      );
      bindEvents();
      applyFilters();
    } catch (error) {
      console.error("Não foi possível carregar /data/data.json:", error);
      document.querySelector(".shell").innerHTML =
        '<section class="empty-state">Não foi possível carregar os dados do hub. Verifique se o arquivo <code>data.json</code> está na pasta <code>./data</code> e abra o projeto por um servidor local ou GitHub Pages.</section>';
    }
  }
  function initTopbarScroll() {
    const topbar = $(".topbar");
    const toTop = $(".back-to-top");
    const sync = () => {
      const showAfter = Math.min(window.innerHeight * 0.5, 400);
      topbar.classList.toggle("is-scrolled", window.scrollY > 8);
      toTop.classList.toggle("is-visible", window.scrollY > showAfter);
    };
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    sync();
  }
  initTopbarScroll();
  init();
})();
