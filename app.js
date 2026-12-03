/* Interações do portfólio: tema claro/escuro, filtro de projetos, ampliar imagens e destaque da aba atual. */
(function () {
  "use strict";

  /* ---------- Tema ---------- */
  var root = document.documentElement;
  var themeBtn = document.getElementById("theme-btn");

  function currentTheme() {
    var set = root.getAttribute("data-theme");
    if (set) return set;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function syncThemeButton() {
    if (!themeBtn) return;
    var dark = currentTheme() === "dark";
    themeBtn.setAttribute("aria-label", dark ? "Mudar para o tema claro" : "Mudar para o tema escuro");
    themeBtn.setAttribute("title", dark ? "Tema claro" : "Tema escuro");
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) { /* sem armazenamento: tudo bem */ }
      syncThemeButton();
    });
    syncThemeButton();
  }

  /* ---------- Filtro de projetos ---------- */
  var chips = document.querySelectorAll("[data-filter]");
  var projects = document.querySelectorAll(".project[data-cat]");
  if (chips.length && projects.length) {
    chips.forEach(function (chip) {
      var f = chip.getAttribute("data-filter");
      var count = chip.querySelector(".count");
      if (count) {
        count.textContent = f === "todos"
          ? projects.length
          : document.querySelectorAll('.project[data-cat~="' + f + '"]').length;
      }
      chip.addEventListener("click", function () {
        chips.forEach(function (c) { c.setAttribute("aria-pressed", c === chip ? "true" : "false"); });
        projects.forEach(function (p) {
          var cats = (p.getAttribute("data-cat") || "").split(" ");
          p.hidden = !(f === "todos" || cats.indexOf(f) !== -1);
        });
      });
    });
    // Se alguém chegar por um link direto (#seguradora etc.), garante que o projeto está visível.
    if (location.hash) {
      var target = document.querySelector(location.hash);
      if (target && target.hidden) { target.hidden = false; }
    }
  }

  /* ---------- Ampliar imagens ---------- */
  var box = document.getElementById("lightbox");
  if (box && typeof box.showModal === "function") {
    var boxImg = box.querySelector("img");
    var boxCap = box.querySelector("[data-cap]");
    document.addEventListener("click", function (ev) {
      var btn = ev.target.closest(".shot button");
      if (!btn) return;
      var img = btn.querySelector("img");
      var fig = btn.closest("figure");
      var cap = fig && fig.querySelector("figcaption");
      boxImg.src = img.getAttribute("src");
      boxImg.alt = img.getAttribute("alt") || "";
      boxCap.textContent = cap ? cap.textContent : "";
      box.showModal();
    });
    box.addEventListener("click", function (ev) {
      if (ev.target === box || ev.target.closest(".close")) box.close();
    });
  }

  /* ---------- Aba atual na página inicial ---------- */
  var spyTabs = document.querySelectorAll('.tab[href^="#"]');
  if (spyTabs.length && "IntersectionObserver" in window) {
    var map = {};
    spyTabs.forEach(function (t) { map[t.getAttribute("href").slice(1)] = t; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        spyTabs.forEach(function (t) { t.removeAttribute("aria-current"); });
        var tab = map[e.target.id];
        if (tab) tab.setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) io.observe(el);
    });
  }

  /* ---------- Ano no rodapé ---------- */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
