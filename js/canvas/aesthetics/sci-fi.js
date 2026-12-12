import { createExperienceViewer } from '../experience-viewer.js';

import { createCyberpunk }
  from '../../aesthetics/sci-fi/cyberpunk.js';
import { createCassetteFuturism }
  from '../../aesthetics/sci-fi/cassette-futurism.js';
import { createSolarpunk }
  from '../../aesthetics/sci-fi/solarpunk.js';
import { createAtompunk }
  from '../../aesthetics/sci-fi/atompunk.js';

// Moved in from other families
import { createCybercore }
  from '../../aesthetics/sci-fi/cybercore.js';          // was dark/cybercore.js
import { createDieselpunkSprite }
  from '../../aesthetics/sci-fi/dieselpunk-sprite.js';  // was gaming/dieselpunk-sprite.js

createExperienceViewer({
  containerId: 'sci-fi-canvas-container',
  stageId: 'era-stage',
  defaultEra: 'cyberpunk',
  eraFactories: {
    cyberpunk: createCyberpunk,
    cassette: createCassetteFuturism,
    solarpunk: createSolarpunk,
    cybercore: createCybercore,
    dieselpunk: createDieselpunkSprite,
    atompunk: createAtompunk,
  }
});

// --- Sci-Fi Canvas Audio Controller (Scoped Strictly to Sci-Fi) ---
const ERA_TUNES = {
  cybercore: './tunes/cybercore.mp3',
};

// Shared singleton audio player so menu & family canvases never overlap
if (!window.__vibeAudio) {
  window.__vibeAudio = new Audio();
  window.__vibeAudio.loop = true;
  window.__vibeAudio.volume = 0.5;
}
const vibeAudio = window.__vibeAudio;

function stopSciFiAudio() {
  if (!window.__vibeAudioOwner || window.__vibeAudioOwner === 'sci-fi') {
    vibeAudio.pause();
    vibeAudio.currentTime = 0;
    vibeAudio.removeAttribute('src');
    vibeAudio.load();
    window.__vibeTargetUrl = '';
    if (window.__vibeAudioOwner === 'sci-fi') {
      window.__vibeAudioOwner = '';
    }
  }
}

function playSciFiTrack(trackUrl) {
  if (!trackUrl) {
    stopSciFiAudio();
    return;
  }

  window.__vibeAudioOwner = 'sci-fi';

  if (window.__vibeTargetUrl !== trackUrl) {
    vibeAudio.pause();
    vibeAudio.currentTime = 0;
    window.__vibeTargetUrl = trackUrl;
    vibeAudio.src = trackUrl;
  }

  vibeAudio.play().catch(() => {
    // Unlocks on first pointerdown/keydown after a hard F5 refresh
  });
}

function syncSciFiAudio() {
  const sciFiSection = document.querySelector('.aesthetic-section[data-family="sci-fi"]');
  if (!sciFiSection) {
    stopSciFiAudio();
    return;
  }

  const activePill = sciFiSection.querySelector('.era-pill.active[data-era]');
  const eraSlug = activePill ? activePill.dataset.era : '';
  playSciFiTrack(ERA_TUNES[eraSlug] || '');
}

// Unlock audio on first click/drag/keypress if refreshed directly on the Sci-Fi page
if (!window.__vibeAudioUnlockBound) {
  window.__vibeAudioUnlockBound = true;
  const unlock = () => {
    if (window.__vibeTargetUrl && vibeAudio.paused) {
      vibeAudio.play().catch(() => {});
    }
  };
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });
}

const sciFiPillObserver = new MutationObserver(() => syncSciFiAudio());

function attachSciFiObserver() {
  const pillBar = document.querySelector('.aesthetic-section[data-family="sci-fi"] .era-pill-bar');
  if (!pillBar) return;
  sciFiPillObserver.disconnect();
  sciFiPillObserver.observe(pillBar, {
    subtree: true,
    attributes: true,
    attributeFilter: ['class'],
  });
}

attachSciFiObserver();
syncSciFiAudio();

document.addEventListener('click', (e) => {
  if (e.target.closest('.aesthetic-section[data-family="sci-fi"]')) {
    requestAnimationFrame(syncSciFiAudio);
  }
});

document.addEventListener('htmx:beforeSwap', () => {
  stopSciFiAudio();
});

document.addEventListener('htmx:afterSwap', () => {
  attachSciFiObserver();
  syncSciFiAudio();
});