import { createExperienceViewer } from '../experience-viewer.js';
import { createSlowcore } from '../../aesthetics/comfort/slowcore.js';
import { createAmbientFocus } from '../../aesthetics/comfort/ambient-focus.js';
import { createBedroomPop } from '../../aesthetics/comfort/bedroom-pop.js';
import { createIndiePop } from '../../aesthetics/comfort/indie-pop.js';
import { createCottagecore } from '../../aesthetics/comfort/cottagecore.js';
import { createCabincore } from '../../aesthetics/comfort/cabincore.js';
import { createGoblincore } from '../../aesthetics/comfort/goblincore.js';
import { createBloomcore } from '../../aesthetics/comfort/bloomcore.js';
import { createGoldenhour } from '../../aesthetics/comfort/golden-hour.js';
import { createCloudcore } from '../../aesthetics/comfort/cloudcore.js';
import { createEthereal } from '../../aesthetics/comfort/ethereal.js';
import { createBoutiqueLounge } from '../../aesthetics/comfort/boutique-lounge.js';
import { createPlazaAvatar } from '../../aesthetics/comfort/plaza-avatar.js';
import { createCorpcore } from '../../aesthetics/comfort/corpcore.js';
import { createHopecore } from '../../aesthetics/comfort/hopecore.js';
import { createElixirEra } from '../../aesthetics/comfort/elixir-era.js';
import { createHobbyHangs } from '../../aesthetics/comfort/hobby-hangs.js';
import { createPreppyTrekker } from '../../aesthetics/comfort/preppy-trekker.js';
import { createRoomService } from '../../aesthetics/comfort/room-service.js';
import { createSlumberSquads } from '../../aesthetics/comfort/slumber-squads.js';
import { createBackStory } from '../../aesthetics/comfort/back-story.js';


createExperienceViewer({
  containerId: 'comfort-canvas-container',
  defaultEra: 'slowcore',
  eraFactories: {
    slowcore: createSlowcore,
    'ambient-focus': createAmbientFocus,
    'bedroom-pop': createBedroomPop,
    'indie-pop': createIndiePop,
    cottagecore: createCottagecore,
    cabincore: createCabincore,
    goblincore: createGoblincore,
    bloomcore: createBloomcore,
    goldenhour: createGoldenhour,
    cloudcore: createCloudcore,
    ethereal: createEthereal,
    boutique: createBoutiqueLounge,
    plaza: createPlazaAvatar,
    corp: createCorpcore,
    hope: createHopecore,
    'elixir-era': createElixirEra,
        'back-story': createBackStory,

    'hobby-hangs': createHobbyHangs,
    'preppy-trekker': createPreppyTrekker,
    'room-service': createRoomService,
    'slumber-squads': createSlumberSquads,
  },
});

// --- Comfort Canvas Audio Controller (Scoped Strictly to Comfort) ---
const COMFORT_TUNES = {
  goldenhour: './tunes/goldenhour.mp3',
  cloudcore: './tunes/cloudcoreethereal.mp3',
  ethereal: './tunes/cloudcoreethereal.mp3',
  bloomcore: './tunes/bloomcore.mp3',
  plaza: './tunes/plazaavatar.mp3',
  slowcore: './tunes/slowcore.mp3',
  'bedroom-pop': './tunes/bedroom-pop.mp3',
  'indie-pop': './tunes/indie-pop.mp3',
  boutique: './tunes/boutique-domestic-lounge.mp3',
  hope: './tunes/hopecore.mp3',
  'elixir-era': './tunes/elixir-era.mp3',
  'back-story': './tunes/back-story.mp3',
  'slumber-squads': './tunes/slumber-squads.mp3',
};

if (!window.__vibeAudio) {
  window.__vibeAudio = new Audio();
  window.__vibeAudio.loop = true;
  window.__vibeAudio.volume = 0.5;
}
const comfortAudio = window.__vibeAudio;

function stopComfortAudio() {
  if (!window.__vibeAudioOwner || window.__vibeAudioOwner === 'comfort') {
    comfortAudio.pause();
    comfortAudio.currentTime = 0;
    comfortAudio.removeAttribute('src');
    comfortAudio.load();
    window.__vibeTargetUrl = '';
  }
}

function playComfortTrack(trackUrl) {
  window.__vibeAudioOwner = 'comfort';

  if (!trackUrl) {
    stopComfortAudio();
    return;
  }

  if (window.__vibeTargetUrl !== trackUrl) {
    comfortAudio.pause();
    comfortAudio.currentTime = 0;
    window.__vibeTargetUrl = trackUrl;
    comfortAudio.src = trackUrl;
  }

  comfortAudio.play().catch((err) => {
    console.warn('VibeOS Audio Playback Notice:', err);
  });
}

function syncComfortAudio() {
  const comfortSection = document.querySelector('.aesthetic-section[data-family="comfort"]');
  if (!comfortSection) {
    stopComfortAudio();
    return;
  }

  const activePill = comfortSection.querySelector('.era-pill.active[data-era]');
  const eraSlug = activePill ? activePill.dataset.era : '';
  playComfortTrack(COMFORT_TUNES[eraSlug] || '');
}

if (!window.__vibeAudioUnlockBound) {
  window.__vibeAudioUnlockBound = true;
  const unlock = () => {
    if (window.__vibeTargetUrl && comfortAudio.paused) {
      comfortAudio.play().catch(() => {});
    }
  };
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });
}

const comfortObserver = new MutationObserver(() => syncComfortAudio());

function attachComfortObserver() {
  const pillBar = document.querySelector('.aesthetic-section[data-family="comfort"] .era-pill-bar');
  if (!pillBar) return;
  comfortObserver.disconnect();
  comfortObserver.observe(pillBar, {
    subtree: true,
    attributes: true,
    attributeFilter: ['class'],
  });
}

attachComfortObserver();
syncComfortAudio();

document.addEventListener('click', (e) => {
  if (e.target.closest('.aesthetic-section[data-family="comfort"]')) {
    requestAnimationFrame(syncComfortAudio);
  }
});

document.addEventListener('htmx:beforeSwap', () => {
  stopComfortAudio();
});

document.addEventListener('htmx:afterSwap', () => {
  attachComfortObserver();
  syncComfortAudio();
});