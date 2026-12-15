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
  // 1. Hard stop if we are not on the main menu route
  if (!isMenuRoute()) return false;

  // 2. Hard stop if any family drawer has content or is visible
  if (hasAnyOpenDrawer()) return false;

  const hasVisibleDrawer = Array.from(document.querySelectorAll(".family-drawer")).some(
    (drawer) => isElementActuallyVisible(drawer)
  );
  if (hasVisibleDrawer) return false;

  // 3. Hard stop if any aesthetic/era view is active
  const visibleActiveSection = Array.from(
    document.querySelectorAll(
      ".aesthetic-section, [data-family].active, .era-pill.active, [data-era].active"
    )
  ).some((el) => isElementActuallyVisible(el));

  return !visibleActiveSection;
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
