// Both language versions are complete, linkable pages on GitHub Pages.
(() => {
  "use strict";
  const language = document.documentElement.lang;
  const preferenceKey = "frontierrsi.language";
  const readingKey = "frontierrsi.language-switch";
  const url = new URL(location.href);

  function remember(languageTag) {
    try { localStorage.setItem(preferenceKey, languageTag); } catch { /* Storage is optional. */ }
  }

  // An explicit language URL is authoritative. Only the directory entry negotiates.
  if (url.pathname.endsWith("/")) {
    let preference;
    try { preference = localStorage.getItem(preferenceKey); } catch { /* Private browsing. */ }
    if (preference !== "en" && preference !== "zh-Hans") {
      preference = navigator.language.startsWith("zh") ? "zh-Hans" : "en";
    }
    if (preference === "zh-Hans") {
      url.pathname += "index.zh.html";
      location.replace(url.href);
      return;
    }
  }

  const links = [...document.querySelectorAll("[data-language-switch]")];
  if (!links.length) return;
  const alternate = new URL(links[0].href);
  function updateLinks() {
    alternate.search = location.search;
    alternate.hash = location.hash;
    for (const link of links) link.href = alternate.href;
  }
  updateLinks();
  window.addEventListener("hashchange", updateLinks);

  function headerHeight() {
    return document.querySelector(".topbar").getBoundingClientRect().height;
  }

  function readingPosition() {
    if (!window.scrollY) return { y: 0 };
    const boundary = headerHeight();
    // Record a position inside a stable section, even when its translation wraps differently.
    const anchors = document.querySelectorAll("main > [id], main details[id], #run");
    let position = { y: window.scrollY };
    let nearest;
    for (const node of anchors) {
      const box = node.getBoundingClientRect();
      if (!box.height) continue;
      const offset = box.top - boundary;
      if (Math.abs(offset) < 48 && (!nearest || Math.abs(offset) < Math.abs(nearest.offset))) {
        nearest = { id: node.id, offset };
      }
      if (offset <= 0 && box.bottom > boundary) {
        position = { id: node.id, fraction: -offset / box.height };
      }
    }
    return nearest || position;
  }

  for (const link of links) {
    // Tabs may change their hash with replaceState, without a hashchange event.
    link.addEventListener("focus", updateLinks);
    link.addEventListener("pointerdown", updateLinks);
    link.addEventListener("click", (event) => {
      updateLinks();
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      remember(link.hreflang);
      const detail = document.getElementById("detail");
      const state = {
        destination: alternate.href,
        position: readingPosition(),
        view: window.FLB_VIEW?.capture(),
        open: [...document.querySelectorAll("main details[id][open]")].map(node => node.id),
        dialogFraction: detail?.open ? detail.scrollTop / Math.max(1, detail.scrollHeight - detail.clientHeight) : 0,
      };
      try { sessionStorage.setItem(readingKey, JSON.stringify(state)); } catch { /* The URL still preserves deep links. */ }
    });
  }

  function restore() {
    let state;
    try {
      state = JSON.parse(sessionStorage.getItem(readingKey));
      sessionStorage.removeItem(readingKey);
    } catch { return; }
    if (!state || state.destination !== location.href) return;
    for (const id of state.open) {
      const node = document.getElementById(id);
      if (node instanceof HTMLDetailsElement) node.open = true;
    }
    if (state.view) window.FLB_VIEW?.restore(state.view);
    // Run after native fragment navigation and the translated page's font/layout pass.
    const restoreScroll = () => {
      const { id, offset, fraction, y } = state.position;
      const node = id && document.getElementById(id);
      const box = node?.getBoundingClientRect();
      const top = box ? window.scrollY + box.top - headerHeight() - (offset ?? -fraction * box.height) : y;
      window.scrollTo({ top: top || 0, behavior: "instant" });
      const dialog = document.getElementById("detail");
      if (dialog?.open) dialog.scrollTop = state.dialogFraction * (dialog.scrollHeight - dialog.clientHeight);
    };
    if (document.readyState === "complete") restoreScroll();
    else window.addEventListener("load", restoreScroll, { once: true });
  }
  if (document.readyState === "complete") restore();
  else document.addEventListener("DOMContentLoaded", restore, { once: true });
})();
