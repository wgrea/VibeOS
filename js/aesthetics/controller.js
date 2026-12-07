// js/aesthetics/controller.js

import "../../aesthetics/ui-history/index.js";
import "../canvas/aesthetics/aero.js";
import "../canvas/aesthetics/vaporwave.js";
import "../canvas/aesthetics/comfort.js";
import "../canvas/aesthetics/kidcore.js";
import "../canvas/aesthetics/gaming.js";
import "../canvas/aesthetics/world.js";
import "../canvas/aesthetics/dark.js";
import "../canvas/aesthetics/lab.js";
import "../canvas/aesthetics/y2k.js";
import "../canvas/aesthetics/sci-fi.js";
import "../canvas/aesthetics/webcore.js";
import "../canvas/aesthetics/academia.js";
import "../canvas/aesthetics/glam.js";
import "../canvas/aesthetics/indie-sleaze.js";
import "../canvas/aesthetics/liminal.js";
import "../canvas/aesthetics/tabula-rasa.js";

// 1. Toggle-close when clicking an already-open family card
document.addEventListener("htmx:beforeRequest", (e) => {
  const card = e.target.closest(".family-card");
  if (!card) return;

  const drawer = card.closest(".family-item")?.querySelector(".family-drawer");
  if (drawer && drawer.innerHTML.trim() !== "") {
    e.preventDefault();
    drawer.innerHTML = "";
  }
});

// 2. Close other open drawers & scroll newly opened family card to the top
document.addEventListener("htmx:afterSwap", (e) => {
  const drawer = e.target.closest(".family-drawer");
  if (!drawer) return;

  const currentItem = drawer.closest(".family-item");

  document.querySelectorAll(".family-drawer").forEach((otherDrawer) => {
    if (otherDrawer !== drawer && otherDrawer.innerHTML.trim() !== "") {
      otherDrawer.innerHTML = "";
    }
  });

  currentItem?.scrollIntoView({ behavior: "smooth", block: "start" });
});
