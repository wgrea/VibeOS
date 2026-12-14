import { createExperienceViewer } from '../experience-viewer.js';

import { createClubSleaze } from '../../aesthetics/indie-sleaze/club.js';
import { createTumblrMySpace } from '../../aesthetics/indie-sleaze/tumblr-myspace.js';
import { createIndieSleazeRevival } from '../../aesthetics/indie-sleaze/indie-sleaze-revival.js';
import { createExtradressed } from '../../aesthetics/indie-sleaze/extradressed.js';

createExperienceViewer({
  containerId: 'indie-sleaze-canvas-container',
  stageId: 'era-stage',
  defaultEra: 'extradressed',
  eraFactories: {
    club: createClubSleaze,
    tumblr: createTumblrMySpace,
    revival: createIndieSleazeRevival,
    extradressed: createExtradressed,
  },
});

// --- Indie Sleaze Canvas Audio Controller (Scoped Strictly to Indie Sleaze) ---
const ERA_TUNES = {
  tumblr: './tunes/tumblrmyspace.mp3',
  'tumblr-myspace': './tunes/tumblrmyspace.mp3',
};

// Shared singleton audio player so menu & family canvases never overlap
if (!window.__vibeAudio) {
  window.__vibeAudio = new Audio();
  window.__vibeAudio.loop = true;
  window.__vibeAudio.volume = 0.5;
}
const vibeAudio = window.__vibeAudio;

function stopIndieSleazeAudio() {
  if (!window.__vibeAudioOwner || window.__vibeAudioOwner === 'indie-sleaze') {
    vibeAudio.pause();
    vibeAudio.currentTime = 0;
    vibeAudio.removeAttribute('src');
    vibeAudio.load();
    window.__vibeTargetUrl = '';
  }
}

function playIndieSleazeTrack(trackUrl) {
  window.__vibeAudioOwner = 'indie-sleaze';

  if (!trackUrl) {
    stopIndieSleazeAudio();
    return;
  }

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

function syncIndieSleazeAudio() {
  const indieSleazeSection = document.querySelector('.aesthetic-section[data-family="indie-sleaze"]');
  if (!indieSleazeSection) {
    stopIndieSleazeAudio();
    return;
  }

  const activePill = indieSleazeSection.querySelector('.era-pill.active[data-era]');
  const eraSlug = activePill ? activePill.dataset.era : '';
  playIndieSleazeTrack(ERA_TUNES[eraSlug] || '');
}

// Unlock audio on first click/drag/keypress if refreshed directly on the Indie Sleaze page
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

const pillObserver = new MutationObserver(() => syncIndieSleazeAudio());

function attachIndieSleazeObserver() {
  const pillBar = document.querySelector('.aesthetic-section[data-family="indie-sleaze"] .era-pill-bar');
  if (!pillBar) return;
  pillObserver.disconnect();
  pillObserver.observe(pillBar, {
    subtree: true,
    attributes: true,
    attributeFilter: ['class'],
  });
}

attachIndieSleazeObserver();
syncIndieSleazeAudio();

document.addEventListener('click', (e) => {
  if (e.target.closest('.aesthetic-section[data-family="indie-sleaze"]')) {
    requestAnimationFrame(syncIndieSleazeAudio);
  }
});

document.addEventListener('htmx:beforeSwap', () => {
  stopIndieSleazeAudio();
});

document.addEventListener('htmx:afterSwap', () => {
  attachIndieSleazeObserver();
  syncIndieSleazeAudio();
});
