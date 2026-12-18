// js/aesthetics/controller.js
// Replace the 16 static canvas imports at the top of js/aesthetics/controller.js with this map:
const FAMILY_MODULES = {
  "ui-history": () => import("../../aesthetics/ui-history/index.js"),
  "frutiger-aero": () => import("../canvas/aesthetics/aero.js"),
  "vaporwave": () => import("../canvas/aesthetics/vaporwave.js"),
  "anti-hustle": () => import("../canvas/aesthetics/comfort.js"),
  "kid-core": () => import("../canvas/aesthetics/kidcore.js"),
  "gaming": () => import("../canvas/aesthetics/gaming.js"),
  "world": () => import("../canvas/aesthetics/world.js"),
  "dark": () => import("../canvas/aesthetics/dark.js"),
  "lab": () => import("../canvas/aesthetics/lab.js"),
  "y2k": () => import("../canvas/aesthetics/y2k.js"),
  "sci-fi": () => import("../canvas/aesthetics/sci-fi.js"),
  "webcore": () => import("../canvas/aesthetics/webcore.js"),
  "academia": () => import("../canvas/aesthetics/academia.js"),
  "glam": () => import("../canvas/aesthetics/glam.js"),
  "indie-sleaze": () => import("../canvas/aesthetics/indie-sleaze.js"),
  "liminal": () => import("../canvas/aesthetics/liminal.js"),
  "tabula-rasa": () => import("../canvas/aesthetics/tabula-rasa.js")
};

const loadedFamilies = new Map();

function ensureFamilyModule(family) {
  if (!family || !FAMILY_MODULES[family]) return Promise.resolve();
  if (!loadedFamilies.has(family)) {
    loadedFamilies.set(
      family,
      FAMILY_MODULES[family]().catch((err) => {
        loadedFamilies.delete(family);
        console.error(`Failed to load module for ${family}:`, err);
      })
    );
  }
  return loadedFamilies.get(family);
}


// 0. Close an already-open family drawer when clicking its header card ("✕ Close")
document.addEventListener(
  "click",
  (e) => {
    const card = e.target.closest(".family-card");
    if (!card || card.closest(".family-drawer")) return;

    const drawer = card.closest(".family-item")?.querySelector(".family-drawer");
    if (drawer && drawer.innerHTML.trim() !== "") {
      e.preventDefault();
      e.stopImmediatePropagation();
      drawer.innerHTML = "";
      syncMainMenuAudio();
    }
  },
  true
);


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

document.addEventListener("htmx:afterSettle", async (e) => {
  const drawer = e.target.closest(".family-drawer");
  if (!drawer || drawer.innerHTML.trim() === "") return;

  const currentItem = drawer.closest(".family-item");
  const family = currentItem?.querySelector(".family-card")?.dataset.family;

  // Ensure the family's Three.js script is loaded
  await ensureFamilyModule(family);

  currentItem?.scrollIntoView({ behavior: "smooth", block: "start" });

  // Let the DOM paint first before initializing WebGL
  requestAnimationFrame(() => {
    const raw = sessionStorage.getItem("vibeos_active_era");
    if (!raw) return;

    try {
      const { family: savedFamily, era } = JSON.parse(raw);
      const section = drawer.querySelector(".aesthetic-section[data-family]");
      if (section && (!savedFamily || section.dataset.family === savedFamily)) {
        const savedPill = section.querySelector(`.era-pill[data-era="${era}"]`);
        if (savedPill && !savedPill.classList.contains("active")) {
          savedPill.click();
        }
      }
    } catch {
      sessionStorage.removeItem("vibeos_active_era");
    }
  });
});


// Start loading the JS module the instant a finger touches the card
document.addEventListener("pointerdown", (e) => {
  const card = e.target.closest(".family-card[data-family]");
  if (card) ensureFamilyModule(card.dataset.family);
}, { passive: true });


// --- Index Main Menu Audio (Main Menu Only) ---
const MAIN_MENU_TRACK = "./tunes/mainmenu.mp3";
const DEFAULT_VOLUME = 0.25;
const MENU_POS_KEY = "vibeos_main_menu_time";

let pendingTrack = null;
let unlockBound = false;

/**
 * Strictly checks if the current URL is the root Main Menu page.
 * Adjust the path check if your menu lives at a specific subpath.
 */
function isMenuRoute() {
  const path = window.location.pathname.toLowerCase();
  if (path.includes("/aesthetics/")) return false;
  return path === "/" || path.endsWith("/index.html") || path.endsWith("/vibeos/");
}

export function getAudio() {
  if (!window.__vibeAudio) {
    const audio = new Audio();
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = DEFAULT_VOLUME;
    window.__vibeAudio = audio;
  }
  return window.__vibeAudio;
}

function isElementActuallyVisible(el) {
  if (!el) return false;
  const style = window.getComputedStyle(el);
  if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) {
    return false;
  }
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

function hasAnyOpenDrawer() {
  return Array.from(document.querySelectorAll(".family-drawer")).some(
    (drawer) => drawer.innerHTML.trim() !== ""
  );
}

function isMainMenuViewActive() {
  if (!isMenuRoute()) return false;
  return !hasAnyOpenDrawer();
}



export function syncMainMenuAudio() {
  if (!isMainMenuViewActive()) {
    stopAudio("main-menu");
    return;
  }
  playTrack(MAIN_MENU_TRACK, "main-menu", DEFAULT_VOLUME);
}

function saveMainMenuTime() {
  const audio = window.__vibeAudio;
  if (!audio || window.__vibeAudioOwner !== "main-menu") return;
  if (Number.isNaN(audio.currentTime) || audio.currentTime <= 0) return;
  sessionStorage.setItem(MENU_POS_KEY, String(audio.currentTime));
}

function getSavedMenuTime() {
  const raw = sessionStorage.getItem(MENU_POS_KEY);
  const value = Number(raw);
  return !raw || Number.isNaN(value) || value <= 0 ? 0 : value;
}

function resumeAtSavedTime(audio, resolvedUrl, owner, volume) {
  const savedTime = getSavedMenuTime();

  const playNow = () => {
    if (!isMainMenuViewActive()) {
      stopAudio("main-menu");
      return;
    }

    if (savedTime > 0 && (!Number.isFinite(audio.duration) || savedTime < audio.duration)) {
      audio.currentTime = savedTime;
    }

    audio.play().catch((err) => {
      if (err?.name === "NotAllowedError") {
        pendingTrack = { src: resolvedUrl, owner, volume };
      } else {
        console.warn("VibeOS audio playback error:", err);
      }
    });
  };

  if (savedTime > 0 && audio.readyState < 1) {
    audio.addEventListener("loadedmetadata", playNow, { once: true });
    return;
  }

  playNow();
}

function bindUnlock() {
  if (unlockBound || !isMenuRoute()) return;
  unlockBound = true;

  const unlock = () => {
    // Do not resume main menu audio if we navigated into an aesthetic page
    if (!isMainMenuViewActive()) {
      stopAudio("main-menu");
      return;
    }

    const audio = getAudio();
    if (pendingTrack && pendingTrack.src) {
      const { src, owner, volume } = pendingTrack;
      pendingTrack = null;
      playTrack(src, owner, volume);
      return;
    }
    if (audio.src && audio.paused && window.__vibeAudioOwner === "main-menu") {
      resumeAtSavedTime(audio, audio.src, "main-menu", audio.volume);
    }
  };

  window.addEventListener("pointerdown", unlock, { passive: true });
  window.addEventListener("keydown", unlock, { passive: true });
}

export function playTrack(src, owner = "main-menu", volume = DEFAULT_VOLUME) {
  if (!src || !isMainMenuViewActive()) {
    stopAudio("main-menu");
    return;
  }

  bindUnlock();

  const resolvedUrl = new URL(src, window.location.href).href;
  const audio = getAudio();
  audio.loop = true;
  audio.preload = "auto";
  audio.volume = volume;
  window.__vibeAudioOwner = owner;

  if (window.__vibeTargetUrl !== resolvedUrl || !audio.src) {
    audio.pause();
    window.__vibeTargetUrl = resolvedUrl;
    audio.src = resolvedUrl;
  }

  resumeAtSavedTime(audio, resolvedUrl, owner, volume);
}

export function pauseTrack(owner = null) {
  const audio = window.__vibeAudio;
  if (!audio) return;

  if (!owner || window.__vibeAudioOwner === owner) {
    saveMainMenuTime();
    pendingTrack = null;
    audio.pause();
    window.__vibeAudioOwner = "";
  }
}

export function stopAudio(owner = null) {
  const audio = window.__vibeAudio;
  if (!audio) return;

  if (!owner || window.__vibeAudioOwner === owner) {
    saveMainMenuTime();
    pendingTrack = null;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    window.__vibeTargetUrl = "";
    window.__vibeAudioOwner = "";
  }
}

export function silenceAllMedia() {
  stopAudio("main-menu");
  document.querySelectorAll("audio, video").forEach((media) => {
    try {
      media.pause();
    } catch {
      // Ignore media elements that cannot be paused directly
    }
  });
}

// --- Initialization & Listeners ---
if (!isMenuRoute()) {
  // Immediately kill main-menu audio if this script is ever loaded on an aesthetic page
  stopAudio("main-menu");
} else {
  bindUnlock();
  syncMainMenuAudio();

  document.addEventListener("click", (e) => {
    if (!isMenuRoute()) return;

    if (e.target.closest?.("a[href]")) {
      stopAudio("main-menu");
      return;
    }

    if (e.target.closest?.(".family-card")) {
      pauseTrack("main-menu");
      requestAnimationFrame(() => {
        syncMainMenuAudio();
        requestAnimationFrame(syncMainMenuAudio);
      });
      return;
    }

    if (e.target.closest?.(".vibe-btn")) {
      requestAnimationFrame(() => {
        syncMainMenuAudio();
        requestAnimationFrame(syncMainMenuAudio);
      });
    }
  });

  document.addEventListener("htmx:beforeRequest", (e) => {
    if (e.detail?.elt?.closest?.(".family-item") || !isMenuRoute()) {
      stopAudio("main-menu");
    }
  });

  document.addEventListener("htmx:afterSettle", (e) => {
    if (e.target.closest?.(".family-drawer") || e.target.closest?.(".family-item")) {
      syncMainMenuAudio();
    }
  });

  document.addEventListener("htmx:afterSwap", (e) => {
    if (e.target.closest?.(".family-drawer") || e.target.closest?.(".family-item")) {
      syncMainMenuAudio();
    }
  });
}

window.addEventListener("pagehide", () => {
  stopAudio("main-menu");
});

window.addEventListener("pageshow", () => {
  if (isMainMenuViewActive()) {
    syncMainMenuAudio();
  } else {
    stopAudio("main-menu");
  }
});
