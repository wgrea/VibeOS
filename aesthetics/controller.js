// js/aesthetics/controller.js
// js/aesthetics/controller.js

const FAMILY_MODULES = {
  "ui-history":    () => import("../../aesthetics/ui-history/index.js"),
  "frutiger-aero": () => import("../canvas/aero.js"),
  "vaporwave":     () => import("../canvas/vaporwave.js"),
  "anti-hustle":   () => import("../canvas/comfort.js"),
  "kid-core":      () => import("../canvas/kidcore.js"),
  "gaming":        () => import("../canvas/gaming.js"),
  "world":         () => import("../canvas/world.js"),
  "dark":          () => import("../canvas/dark.js"),
  "lab":           () => import("../canvas/lab.js"),
};

const loadedModules = new Set();

// 1. Toggle-close when clicking an already-open family card
document.addEventListener("htmx:beforeRequest", (e) => {
  const card = e.target.closest(".family-card");
  console.log("[HTMX beforeRequest]", card?.dataset.family, e.detail.requestConfig.path);
  if (!card) return;

  const drawer = card.closest(".family-item")?.querySelector(".family-drawer");
  if (drawer && drawer.innerHTML.trim() !== "") {
    console.log("[HTMX] Closing already-open drawer for:", card.dataset.family);
    e.preventDefault();
    drawer.innerHTML = "";
  }
});

// 2. Close other open drawers, lazy-load the family's JS module, & scroll into view
document.addEventListener("htmx:afterSwap", async (e) => {
  const drawer = e.target.closest(".family-drawer");
  console.log("[HTMX afterSwap] target:", e.target, "innerHTML length:", drawer?.innerHTML.length);
  if (!drawer) return;
  // ... rest of your existing code

  const currentItem = drawer.closest(".family-item");
  const family = currentItem?.querySelector(".family-card")?.dataset.family;

  document.querySelectorAll(".family-drawer").forEach((otherDrawer) => {
    if (otherDrawer !== drawer && otherDrawer.innerHTML.trim() !== "") {
      otherDrawer.innerHTML = "";
    }
  });

  if (family && FAMILY_MODULES[family] && !loadedModules.has(family)) {
    loadedModules.add(family);
    await FAMILY_MODULES[family]();
  }

  currentItem?.scrollIntoView({ behavior: "smooth", block: "start" });
});
