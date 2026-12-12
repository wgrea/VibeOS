import { createExperienceViewer } from '../experience-viewer.js';

import { createEccojams } from '../../aesthetics/vaporwave/eccojams.js';
import { createFloralShoppe } from '../../aesthetics/vaporwave/floral-shoppe.js';
import { createMallsoft } from '../../aesthetics/vaporwave/mallsoft/index.js';
import { createFutureFunk } from '../../aesthetics/vaporwave/future-funk.js';
import { createSlushwave } from '../../aesthetics/vaporwave/slushwave.js';
import { createUtopianVirtual } from '../../aesthetics/vaporwave/utopian-virtual.js';
import { createBrokenTransmission } from '../../aesthetics/vaporwave/broken-transmission.js';
import { createDreampunk } from '../../aesthetics/vaporwave/dreampunk.js';
import { createLateNightLofi } from '../../aesthetics/vaporwave/late-night-lofi.js';
import { createDolphin } from '../../aesthetics/vaporwave/dolphin.js';
import { createVaportrap } from '../../aesthetics/vaporwave/vaportrap.js';
import { createSimpsonswave } from '../../aesthetics/vaporwave/simpsonswave.js';
import { createFauxUtopian } from '../../aesthetics/vaporwave/faux-utopian.js';
import { createHardvapour } from '../../aesthetics/vaporwave/hardvapour.js';
import { createVhsPop } from '../../aesthetics/vaporwave/vhs-pop.js';
import { createOceanGrunge } from '../../aesthetics/vaporwave/ocean-grunge.js';
import { createBarberBeats } from '../../aesthetics/vaporwave/barber-beats.js';
import { createHypnagogicDrift } from '../../aesthetics/vaporwave/hypnagogic-drift.js';
import { createVaporTwitch } from '../../aesthetics/vaporwave/vapor-twitch.js';
import { createPhonk } from '../../aesthetics/vaporwave/phonk.js';
import { createVoidgaze } from '../../aesthetics/vaporwave/voidgaze.js';
import { createDariacore } from '../../aesthetics/vaporwave/dariacore.js';
import { createHexd } from '../../aesthetics/vaporwave/hexd.js';
import { createKrushclub } from '../../aesthetics/vaporwave/krushclub.js';
import { createPluggnb } from '../../aesthetics/vaporwave/pluggnb.js';
import { createPromptCore } from '../../aesthetics/vaporwave/prompt-core.js';
import { createScenecore } from '../../aesthetics/vaporwave/scenecore.js';
import { createSlopwave } from '../../aesthetics/vaporwave/slopwave.js';
import { createGhostPop } from '../../aesthetics/vaporwave/ghost-pop.js';
import { createCorecore } from '../../aesthetics/vaporwave/corecore.js';
import { createSovietwave } from '../../aesthetics/vaporwave/sovietwave.js';

createExperienceViewer({
  containerId: 'vaporwave-canvas-container',
  stageId: 'era-stage',
  defaultEra: 'eccojams',
  allowFirstPerson: true,
  eraFactories: {
    eccojams: createEccojams,
    floral: createFloralShoppe,
    mallsoft: createMallsoft,
    futurefunk: createFutureFunk,
    slushwave: createSlushwave,
    utopian: createUtopianVirtual,
    signalwave: createBrokenTransmission,
    dreampunk: createDreampunk,
    lofi: createLateNightLofi,
    dolphin: createDolphin,
    vaportrap: createVaportrap,
    simpsonswave: createSimpsonswave,
    fauxutopian: createFauxUtopian,
    hardvapour: createHardvapour,
    vhspop: createVhsPop,
    oceangrunge: createOceanGrunge,
    barberbeats: createBarberBeats,
    hypnagogicdrift: createHypnagogicDrift,
    vaportwitch: createVaporTwitch,
    phonk: createPhonk,
    voidgaze: createVoidgaze,
    dariacore: createDariacore,
    hexd: createHexd,
    pluggnb: createPluggnb,
    ghostpop: createGhostPop,
    corecore: createCorecore,
    krushclub: createKrushclub,
    scenecore: createScenecore,
    promptcore: createPromptCore,
    slopwave: createSlopwave,
    sovietwave: createSovietwave,
  },
});

// --- Vaporwave Canvas Audio Controller ---
(() => {
  const VAPORWAVE_TUNES = {
    corecore: './tunes/corecore.mp3',
    mallsoft: './tunes/mallsoft.mp3',
    hypnagogicdrift: './tunes/hypnagogicdrift.mp3',
    'hypnagogic-drift': './tunes/hypnagogicdrift.mp3',
    lofi: './tunes/late-night-lofi.mp3',
    'late-night-lofi': './tunes/late-night-lofi.mp3',
    slushwave: './tunes/slushwave.mp3',
    utopian: './tunes/utopianvirtual.mp3',
    'utopian-virtual': './tunes/utopianvirtual.mp3',
    hardvapor: './tunes/hardvapor.mp3',
    hardvapour: './tunes/hardvapor.mp3',
    oceangrunge: './tunes/oceangrunge.mp3',
    'ocean-grunge': './tunes/oceangrunge.mp3',
    barberbeats: './tunes/barberbeats.mp3',
    'barber-beats': './tunes/barberbeats.mp3',
    dreampunk: './tunes/dreampunk.mp3',
    fauxutopian: './tunes/fauxutopian.mp3',
    'faux-utopian': './tunes/fauxutopian.mp3',
    hexd: './tunes/hexd.mp3',
    voidgaze: './tunes/voidgaze.mp3',
    ghostpop: './tunes/ghost-pop.mp3',
    'ghost-pop': './tunes/ghost-pop.mp3',
  };



console.log([...document.querySelectorAll('.family-drawer')].map(d => d.innerHTML).filter(Boolean));


  if (!window.__vibeAudio) {
    window.__vibeAudio = new Audio();
    window.__vibeAudio.loop = true;
    window.__vibeAudio.volume = 0.5;
  }
  const audio = window.__vibeAudio;

  function stopVaporwaveAudio() {
    if (window.__vibeAudioOwner === 'vaporwave') {
      audio.pause();
      audio.currentTime = 0;
      audio.removeAttribute('src');
      audio.load();
      window.__vibeTargetUrl = '';
      window.__vibeAudioOwner = '';
    }
  }

  function playVaporwaveTrack(trackUrl) {
    if (!trackUrl) {
      stopVaporwaveAudio();
      return;
    }

    window.__vibeAudioOwner = 'vaporwave';

    if (window.__vibeTargetUrl !== trackUrl) {
      audio.pause();
      audio.currentTime = 0;
      window.__vibeTargetUrl = trackUrl;
      audio.src = trackUrl;
    }

    audio.play().catch((err) => {
      console.warn('VibeOS Vaporwave Audio Notice:', err);
    });
  }

  function syncVaporwaveAudio() {
    const section = document.querySelector('.aesthetic-section[data-family="vaporwave"]');
    if (!section) {
      stopVaporwaveAudio();
      return;
    }

    const activePill = section.querySelector('.era-pill.active[data-era]');
    const eraSlug = activePill ? activePill.dataset.era.trim() : '';
    playVaporwaveTrack(VAPORWAVE_TUNES[eraSlug] || '');
  }

  if (!window.__vaporwaveControllerBound) {
    window.__vaporwaveControllerBound = true;
    const observer = new MutationObserver(() => syncVaporwaveAudio());

    const attachObserver = () => {
      const pillBar = document.querySelector('.aesthetic-section[data-family="vaporwave"] .era-pill-bar');
      if (!pillBar) return;
      observer.disconnect();
      observer.observe(pillBar, { subtree: true, attributes: true, attributeFilter: ['class'] });
    };

    document.addEventListener('click', (e) => {
      if (e.target.closest('.aesthetic-section[data-family="vaporwave"]')) {
        requestAnimationFrame(syncVaporwaveAudio);
      }
    });

    document.addEventListener('htmx:beforeSwap', stopVaporwaveAudio);
    document.addEventListener('htmx:afterSwap', () => {
      attachObserver();
      syncVaporwaveAudio();
    });

    window.__attachVaporwaveObserver = attachObserver;
  }

  window.__attachVaporwaveObserver();
  syncVaporwaveAudio();
})();