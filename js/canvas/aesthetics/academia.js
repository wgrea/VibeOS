// js/canvas/academia.js
import { createExperienceViewer } from '../experience-viewer.js';

import { createDarkAcademia }  from '../../aesthetics/academia/dark.js';
import { createLightAcademia } from '../../aesthetics/academia/light.js';
import { createCastlecore }    from '../../aesthetics/academia/castlecore.js';
import { createLibrarianChic } from '../../aesthetics/academia/librarian-chic.js';
import { createPoetcore }      from '../../aesthetics/academia/poetcore.js';
import { createAncientAbodes } from '../../aesthetics/academia/ancient-abodes.js';

createExperienceViewer({
  containerId: 'academia-canvas-container',

  defaultEra: 'dark-academia',

  eraFactories: {
    'dark-academia':  createDarkAcademia,
    'light-academia': createLightAcademia,
    'castlecore':     createCastlecore,
    'librarian-chic': createLibrarianChic,
    'poetcore':       createPoetcore,
    'ancient-abodes': createAncientAbodes,
  }
});


// --- Academia Canvas Audio Controller (Scoped Strictly to Academia) ---
const ERA_TUNES = {
  'dark-academia': './tunes/dark.mp3',
  'poetcore': './tunes/poetcore.mp3',
};
// Shared singleton audio player so menu & family canvases never overlap
if (!window.__vibeAudio) {
  window.__vibeAudio = new Audio();
  window.__vibeAudio.loop = true;
  window.__vibeAudio.volume = 0.5;
}
const vibeAudio = window.__vibeAudio;

function stopAcademiaAudio() {
  if (!window.__vibeAudioOwner || window.__vibeAudioOwner === 'academia') {
    vibeAudio.pause();
    vibeAudio.currentTime = 0;
    vibeAudio.removeAttribute('src');
    vibeAudio.load();
    window.__vibeTargetUrl = '';
  }
}

function playAcademiaTrack(trackUrl) {
  window.__vibeAudioOwner = 'academia';

  if (!trackUrl) {
    stopAcademiaAudio();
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

function syncAcademiaAudio() {
  const academiaSection = document.querySelector('.aesthetic-section[data-family="academia"]');
  if (!academiaSection) {
    stopAcademiaAudio();
    return;
  }

  const activePill = academiaSection.querySelector('.era-pill.active[data-era]');
  const eraSlug = activePill ? activePill.dataset.era : '';
  playAcademiaTrack(ERA_TUNES[eraSlug] || '');
}

// Unlock audio on first click/drag/keypress if refreshed directly on the Academia page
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

const pillObserver = new MutationObserver(() => syncAcademiaAudio());

function attachAcademiaObserver() {
  const pillBar = document.querySelector('.aesthetic-section[data-family="academia"] .era-pill-bar');
  if (!pillBar) return;
  pillObserver.disconnect();
  pillObserver.observe(pillBar, {
    subtree: true,
    attributes: true,
    attributeFilter: ['class'],
  });
}

attachAcademiaObserver();
syncAcademiaAudio();

document.addEventListener('click', (e) => {
  if (e.target.closest('.aesthetic-section[data-family="academia"]')) {
    requestAnimationFrame(syncAcademiaAudio);
  }
});

document.addEventListener('htmx:beforeSwap', () => {
  stopAcademiaAudio();
});

document.addEventListener('htmx:afterSwap', () => {
  attachAcademiaObserver();
  syncAcademiaAudio();
});
