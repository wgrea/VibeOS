import { createExperienceViewer } from '../experience-viewer.js';

import { createCornfield } from '../../aesthetics/dark/cornfield/index.js';
import { createEery } from '../../aesthetics/dark/eery.js';
import { createCarnival } from '../../aesthetics/dark/carnival.js';
import { createWitch } from '../../aesthetics/dark/witch.js';
import { createScammer } from '../../aesthetics/dark/scammer.js';
import { createCaptchacore } from '../../aesthetics/dark/captchacore.js';
import { createBastardcore } from '../../aesthetics/dark/bastardcore.js';
import { createGybercore } from '../../aesthetics/dark/gybercore.js';
import { createGrunge } from '../../aesthetics/dark/grunge.js';
import { createEmo } from '../../aesthetics/dark/emo.js';
import { createSurveillance } from '../../aesthetics/dark/surveillance.js';
import { createCCTVcore } from '../../aesthetics/dark/cctvcore.js';
import { createBrutalism } from '../../aesthetics/dark/brutalism.js';
import { createDoomer } from '../../aesthetics/dark/doomer.js';
import { createFoggyTrain } from '../../aesthetics/dark/foggy-train.js';
import { createObsidianStudio } from '../../aesthetics/dark/obsidian-studio.js';
import { createUncannyValley } from '../../aesthetics/dark/uncanny-valley.js';
import { createVampRomantic } from '../../aesthetics/dark/vamp-romantic.js';
import { createHorrorSwamp } from '../../aesthetics/dark/horror-swamp.js';
import { createMossBoss } from '../../aesthetics/dark/moss-boss.js';

createExperienceViewer({
  containerId: 'dark-canvas-container',
  stageId: 'dark-stage',
  defaultEra: 'cornfield',
  eraFactories: {
    cornfield: createCornfield,
    eery: createEery,
    carnival: createCarnival,
    witch: createWitch,
    scammer: createScammer,
    captchacore: createCaptchacore,
    bastardcore: createBastardcore,
    gybercore: createGybercore,
    grunge: createGrunge,
    emo: createEmo,
    surveillance: createSurveillance,
    cctv: createCCTVcore,
    brutalism: createBrutalism,
    doomer: createDoomer,
    'foggy-train': createFoggyTrain,
    'obsidian-studio': createObsidianStudio,
    'uncanny-valley': createUncannyValley,
    'vamp-romantic': createVampRomantic,
    'horror-swamp': createHorrorSwamp,
        'moss-boss': createMossBoss,

  },
});

// --- Dark Canvas Audio Controller (Scoped Strictly to Dark) ---
const DARK_TUNES = {
  carnival: './tunes/carnival.mp3',
  doomer: './tunes/doomer.mp3',
  gybercore: './tunes/gybercore.mp3',
};

if (!window.__vibeAudio) {
  window.__vibeAudio = new Audio();
  window.__vibeAudio.loop = true;
  window.__vibeAudio.volume = 0.5;
}
const vibeAudio = window.__vibeAudio;

function stopDarkAudio() {
  if (!window.__vibeAudioOwner || window.__vibeAudioOwner === 'dark') {
    vibeAudio.pause();
    vibeAudio.currentTime = 0;
    vibeAudio.removeAttribute('src');
    vibeAudio.load();
    window.__vibeTargetUrl = '';
  }
}

function playDarkTrack(trackUrl) {
  window.__vibeAudioOwner = 'dark';

  if (!trackUrl) {
    stopDarkAudio();
    return;
  }

  if (window.__vibeTargetUrl !== trackUrl) {
    vibeAudio.pause();
    vibeAudio.currentTime = 0;
    window.__vibeTargetUrl = trackUrl;
    vibeAudio.src = trackUrl;
  }

  vibeAudio.play().catch((err) => {
    console.warn('VibeOS Audio Playback Notice:', err);
  });
}

function syncDarkAudio() {
  const darkSection = document.querySelector('.aesthetic-section[data-family="dark"]');
  if (!darkSection) {
    stopDarkAudio();
    return;
  }

  const activePill = darkSection.querySelector('.era-pill.active[data-era]');
  const eraSlug = activePill ? activePill.dataset.era : '';
  playDarkTrack(DARK_TUNES[eraSlug] || '');
}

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

const darkObserver = new MutationObserver(() => syncDarkAudio());

function attachDarkObserver() {
  const pillBar = document.querySelector('.aesthetic-section[data-family="dark"] .era-pill-bar');
  if (!pillBar) return;
  darkObserver.disconnect();
  darkObserver.observe(pillBar, {
    subtree: true,
    attributes: true,
    attributeFilter: ['class'],
  });
}

attachDarkObserver();
syncDarkAudio();

document.addEventListener('click', (e) => {
  if (e.target.closest('.aesthetic-section[data-family="dark"]')) {
    requestAnimationFrame(syncDarkAudio);
  }
});

document.addEventListener('htmx:beforeSwap', () => {
  stopDarkAudio();
});

document.addEventListener('htmx:afterSwap', () => {
  attachDarkObserver();
  syncDarkAudio();
});
