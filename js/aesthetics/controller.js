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

// 1. Save the active Three.js era whenever any .era-pill is clicked
document.addEventListener("click", (e) => {
  const pill = e.target.closest(".era-pill[data-era]");
  if (!pill) return;

  const section = pill.closest(".aesthetic-section[data-family]");
  const family = section?.dataset.family || "";
  sessionStorage.setItem("vibeos_active_era", JSON.stringify({
    family,
    era: pill.dataset.era
  }));
});

// 2. Scroll newly opened family card to the top & restore its active Three.js object
document.addEventListener("htmx:afterSettle", (e) => {
  const drawer = e.target.closest(".family-drawer");
  if (!drawer || drawer.innerHTML.trim() === "") return;

  const currentItem = drawer.closest(".family-item");
  currentItem?.scrollIntoView({ behavior: "smooth", block: "start" });

  // Restore saved Three.js era pill if it belongs to this family
  const raw = sessionStorage.getItem("vibeos_active_era");
  if (!raw) return;

  try {
    const { family, era } = JSON.parse(raw);
    const section = drawer.querySelector(".aesthetic-section[data-family]");
    if (section && (!family || section.dataset.family === family)) {
      const savedPill = section.querySelector(`.era-pill[data-era="${era}"]`);
      if (savedPill && !savedPill.classList.contains("active")) {
        savedPill.click();
      }
    }
  } catch {
    sessionStorage.removeItem("vibeos_active_era");
  }
});
