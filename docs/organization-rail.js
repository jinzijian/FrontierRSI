(() => {
  "use strict";

  function init() {
    const section = document.getElementById("organizations");
    const rail = section?.querySelector("#organization-scroll");
    const toggle = section?.querySelector("#organization-toggle");
    const original = rail?.querySelector(".organization-grid");
    if (!original || !original.children.length || !toggle) return;
    const chinese = document.documentElement.lang.toLowerCase().startsWith("zh");

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const copies = [];
    const speed = 32; // CSS pixels per second, independent of display refresh rate.
    let playing = !motion.matches;
    let hovering = false;
    let visible = true;
    let period = 0;
    let frame = 0;
    let position = 0;
    let previousTime = null;

    function appendCopy() {
      const copy = original.cloneNode(true);
      copy.setAttribute("aria-hidden", "true");
      copy.dataset.railCopy = "";
      copy.removeAttribute("id");
      for (const node of copy.querySelectorAll("[id]")) node.removeAttribute("id");
      for (const link of copy.querySelectorAll("a[href]")) link.tabIndex = -1;
      copies.push(copy);
      rail.append(copy);
    }

    function tick(now) {
      if (previousTime !== null) {
        // Keep fractions in our accumulator; a scrollport may round to whole pixels.
        const elapsed = Math.min(now - previousTime, 64);
        position = (position + speed * elapsed / 1000) % period;
        rail.scrollLeft = position;
      }
      previousTime = now;
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      const active = playing && period > 0 && visible && !document.hidden &&
        !hovering && !rail.contains(document.activeElement);
      if (active && !frame) {
        position = Math.max(0, rail.scrollLeft) % period;
        previousTime = null;
        frame = requestAnimationFrame(tick);
      } else if (!active && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    }

    function setPlaying(value) {
      playing = value;
      const action = value ? (chinese ? "暂停" : "Pause") : (chinese ? "播放" : "Play");
      toggle.textContent = action;
      toggle.setAttribute("aria-label", chinese
        ? (value ? "暂停机构标志自动滚动" : "启动机构标志自动滚动")
        : action + " automatic logo scrolling");
      sync();
    }

    function measure() {
      if (!copies.length) appendCopy();
      const bounds = original.getBoundingClientRect();
      // Measuring from one list start to the next includes the gap between lists.
      period = copies[0].getBoundingClientRect().left - bounds.left;
      if (period > 0) {
        const gap = Math.max(0, period - bounds.width);
        const count = Math.max(1, Math.ceil((rail.clientWidth + gap + 1) / period));
        while (copies.length < count) appendCopy();
        while (copies.length > count) copies.pop().remove();
        position = Math.max(0, rail.scrollLeft) % period;
      }
      toggle.hidden = period <= 0;
      sync();
    }

    toggle.setAttribute("aria-controls", rail.id);
    toggle.addEventListener("click", () => setPlaying(!playing));
    rail.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse" || e.pointerType === "pen") {
        hovering = true;
        sync();
      }
    });
    rail.addEventListener("pointerleave", () => {
      hovering = false;
      sync();
    });
    // Hand control to readers who swipe, drag the scrollbar or use horizontal keys.
    rail.addEventListener("pointerdown", () => setPlaying(false), { passive: true });
    rail.addEventListener("wheel", (e) => {
      if (e.deltaX || e.shiftKey) setPlaying(false);
    }, { passive: true });
    rail.addEventListener("keydown", (e) => {
      if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) setPlaying(false);
    });
    // A copy keeps normal link activation (including middle-click and context menus)
    // without accepting pointer focus inside a subtree hidden from assistive technology.
    rail.addEventListener("mousedown", (e) => {
      if (e.button === 0 && e.target.closest("[data-rail-copy] a")) e.preventDefault();
    });
    rail.addEventListener("focusin", (e) => {
      const copy = e.target.closest("[data-rail-copy]");
      if (copy) {
        const index = Array.from(copy.querySelectorAll("a[href]")).indexOf(e.target);
        const peer = original.querySelectorAll("a[href]")[index];
        if (peer) {
          peer.focus({ preventScroll: true });
          peer.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
        }
      }
      sync();
    });
    rail.addEventListener("focusout", () => queueMicrotask(sync));
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", (e) => {
      if (e.matches) setPlaying(false);
    });
    const resize = new ResizeObserver(measure);
    resize.observe(original);
    resize.observe(rail);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    visibility.observe(rail);
    setPlaying(playing);
    measure();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
