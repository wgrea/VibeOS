// aesthetics/lab/dj/pads/synth/modernVoices.js
// Atmospheric, Surreal Choir, Nostalgia, Transit & Impact Recipes

function makeEnvelope(ac, dest, now, dur, { peak = 0.28, attack = 0.01 } = {}) {
  const safeDur = Math.max(0.05, dur);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0005, now);
  g.gain.linearRampToValueAtTime(peak, now + Math.min(attack, safeDur * 0.48));
  g.gain.exponentialRampToValueAtTime(0.0005, now + safeDur);
  g.connect(dest);
  return g;
}

function getRootFreq(pad, fallback = 261.63) {
  const f = pad?.freqs?.[0];
  return typeof f === 'number' && Number.isFinite(f) && f > 0 ? f : fallback;
}

function getPitchRatio(pad, refFreq = 261.63) {
  return getRootFreq(pad, refFreq) / refFreq;
}

export const MODERN_VOICES = {
  // 1. Surreal Vocal Choir ("Ooh / Aah" vowel formant filters + slow bloom)
  surrealChoir({ ac, masterOut, pad, now, dur }) {
    const freqs = pad?.freqs?.length ? pad.freqs : [261.63, 329.63, 392.00];
    const cDur = Math.max(1.1, dur);
    const outGain = makeEnvelope(ac, masterOut, now, cDur, { peak: 0.3, attack: 0.32 });

    const formants = [
      { freq: 360, q: 5.5, gain: 0.9 },
      { freq: 820, q: 6.5, gain: 0.65 },
      { freq: 2450, q: 8.0, gain: 0.3 }
    ];

    const filters = formants.map(({ freq, q, gain }) => {
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(freq * 0.92, now);
      bp.frequency.linearRampToValueAtTime(freq * 1.06, now + cDur * 0.6);
      bp.Q.setValueAtTime(q, now);

      const fGain = ac.createGain();
      fGain.gain.setValueAtTime(gain, now);
      bp.connect(fGain);
      fGain.connect(outGain);
      return bp;
    });

    freqs.forEach((f) => {
      [-10, 0, 10].forEach((det) => {
        const osc = ac.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now);
        osc.detune.setValueAtTime(det, now);
        filters.forEach((flt) => osc.connect(flt));
        osc.start(now);
        osc.stop(now + cDur + 0.03);
      });
    });
  },

  // 2. Nostalgic Daydream (warm pitch-drifting keys / memory haze)
  daydreamBloom({ ac, masterOut, pad, now, dur }) {
    const freqs = pad?.freqs?.length ? pad.freqs : [261.63, 329.63, 392.00, 493.88];
    const dDur = Math.max(1.0, dur);

    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(480, now);
    lp.frequency.linearRampToValueAtTime(1550, now + dDur * 0.42);
    lp.frequency.exponentialRampToValueAtTime(440, now + dDur);

    const outGain = makeEnvelope(ac, masterOut, now, dDur, { peak: 0.26, attack: 0.24 });
    lp.connect(outGain);

    const lfo = ac.createOscillator();
    const lfoDepth = ac.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(3.2, now);
    lfoDepth.gain.setValueAtTime(8, now);
    lfo.connect(lfoDepth);
    lfo.start(now);
    lfo.stop(now + dDur + 0.03);

    freqs.forEach((f, idx) => {
      const osc = ac.createOscillator();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.detune.setValueAtTime((idx - 1.5) * 5, now);
      lfoDepth.connect(osc.detune);
      osc.connect(lp);
      osc.start(now);
      osc.stop(now + dDur + 0.03);
    });
  },

  // 3. Heading to the Airport / Cabin Swell + Terminal Chime
  airportLift({ ac, masterOut, whiteNoiseBuffer, pad, now, dur }) {
    const aDur = Math.max(1.0, dur);
    const ratio = getPitchRatio(pad, 261.63);

    if (whiteNoiseBuffer) {
      const air = ac.createBufferSource();
      air.buffer = whiteNoiseBuffer;
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(180, now);
      lp.frequency.exponentialRampToValueAtTime(Math.min(2400, 920 * Math.sqrt(ratio)), now + aDur * 0.85);
      const airGain = makeEnvelope(ac, masterOut, now, aDur, { peak: 0.26, attack: aDur * 0.5 });
      air.connect(lp);
      lp.connect(airGain);
      air.start(now);
      air.stop(now + aDur + 0.03);
    }

    const engineGain = makeEnvelope(ac, masterOut, now, aDur, { peak: 0.24, attack: aDur * 0.45 });
    const engine = ac.createOscillator();
    engine.type = 'sine';
    engine.frequency.setValueAtTime(68 * ratio, now);
    engine.frequency.exponentialRampToValueAtTime(145 * ratio, now + aDur);
    engine.connect(engineGain);
    engine.start(now);
    engine.stop(now + aDur + 0.03);

    [
      { f: 493.88 * ratio, t: 0.06, d: 0.35 },
      { f: 659.25 * ratio, t: 0.26, d: 0.5 }
    ].forEach(({ f, t, d }) => {
      const cGain = makeEnvelope(ac, masterOut, now + t, d, { peak: 0.14, attack: 0.012 });
      const chime = ac.createOscillator();
      chime.type = 'sine';
      chime.frequency.setValueAtTime(f, now + t);
      chime.connect(cGain);
      chime.start(now + t);
      chime.stop(now + t + d + 0.02);
    });
  },

  // 4. Runway Touchdown Thump + Air Wash + Arrival Chord
  airportTouchdown({ ac, masterOut, whiteNoiseBuffer, pad, now, dur }) {
    const lDur = Math.max(0.85, dur);
    const root = getRootFreq(pad, 261.63);
    const ratio = root / 261.63;

    // Sub thump (tucked underneath so pitch stays clear)
    const thumpGain = makeEnvelope(ac, masterOut, now, 0.34, { peak: 0.28, attack: 0.008 });
    const thump = ac.createOscillator();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(125 * ratio, now);
    thump.frequency.exponentialRampToValueAtTime(Math.max(28, 38 * ratio), now + 0.30);
    thump.connect(thumpGain);
    thump.start(now);
    thump.stop(now + 0.38);

    // Air wash (lighter burst so it doesn't mask the note)
    if (whiteNoiseBuffer) {
      const rush = ac.createBufferSource();
      rush.buffer = whiteNoiseBuffer;
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(950, now);
      lp.frequency.exponentialRampToValueAtTime(140, now + lDur);
      const rGain = makeEnvelope(ac, masterOut, now, lDur, { peak: 0.14, attack: 0.02 });
      rush.connect(lp);
      lp.connect(rGain);
      rush.start(now);
      rush.stop(now + lDur + 0.03);
    }

    // Clear tonal arrival note + octave overtone for unmistakable pitch
    const chord = pad?.freqs?.length ? pad.freqs : [root, root * 1.498, root * 2.245];
    chord.forEach((f) => {
      // Primary note (immediate attack, louder presence)
      const padGain = makeEnvelope(ac, masterOut, now, lDur, { peak: 0.28, attack: 0.02 });
      const osc = ac.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now);
      osc.connect(padGain);
      osc.start(now);
      osc.stop(now + lDur + 0.03);

      // Octave shimmer so low notes cut through clearly
      const highGain = makeEnvelope(ac, masterOut, now, lDur * 0.85, { peak: 0.11, attack: 0.015 });
      const highOsc = ac.createOscillator();
      highOsc.type = 'sine';
      highOsc.frequency.setValueAtTime(f * 2, now);
      highOsc.connect(highGain);
      highOsc.start(now);
      highOsc.stop(now + lDur + 0.03);
    });
  },

  // 5. Adrenaline Rush Hit (upward sweep + high air snap)
  adrenalineRush({ ac, masterOut, whiteNoiseBuffer, pad, now, dur }) {
    const rDur = Math.max(0.4, dur);
    const ratio = getPitchRatio(pad, 261.63);

    const gain = makeEnvelope(ac, masterOut, now, rDur, { peak: 0.34, attack: 0.005 });
    const osc = ac.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(95 * ratio, now);
    osc.frequency.exponentialRampToValueAtTime(620 * ratio, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(180 * ratio, now + rDur);

    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2400, now);
    lp.frequency.exponentialRampToValueAtTime(340, now + rDur);

    osc.connect(lp);
    lp.connect(gain);
    osc.start(now);
    osc.stop(now + rDur + 0.02);

    if (whiteNoiseBuffer) {
      const snap = ac.createBufferSource();
      snap.buffer = whiteNoiseBuffer;
      const hp = ac.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(1800, now);
      const sGain = makeEnvelope(ac, masterOut, now, 0.2, { peak: 0.18, attack: 0.003 });
      snap.connect(hp);
      hp.connect(sGain);
      snap.start(now);
      snap.stop(now + 0.22);
    }
  },

  // 6. Scale-pitched Low-End Pulse
  reeseBass({ ac, masterOut, pad, now, dur }) {
    const freq = getRootFreq(pad, 65.41);
    const bDur = Math.max(0.35, dur);

    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.max(320, freq * 6.5), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(110, freq * 2.1), now + bDur);

    const gain = makeEnvelope(ac, masterOut, now, bDur, { peak: 0.4, attack: 0.01 });
    filter.connect(gain);

    [-12, 12].forEach((detune) => {
      const osc = ac.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(detune, now);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + bDur + 0.02);
    });
  },

// 7. Scale-pitched Sub Bass
  sub808({ ac, masterOut, pad, now, dur }) {
    const freq = getRootFreq(pad, 55.0);
    const sDur = Math.max(0.45, dur);

    // Soft saturation shaper so low sine frequencies translate clearly on any speaker
    const shaper = ac.createWaveShaper();
    const curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const x = (i * 2) / 256 - 1;
      curve[i] = Math.tanh(x * 2.2);
    }
    shaper.curve = curve;

    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.max(260, freq * 5), now);

    // 1. Primary saturated sub body
    const gain = makeEnvelope(ac, shaper, now, sDur, { peak: 0.65, attack: 0.005 });
    const osc = ac.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 1.6, now);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.045);
    osc.connect(gain);

    // 2. Octave harmonic layer so note changes stand out immediately
    const overtoneGain = makeEnvelope(ac, shaper, now, sDur * 0.85, { peak: 0.22, attack: 0.008 });
    const overtone = ac.createOscillator();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 3.2, now);
    overtone.frequency.exponentialRampToValueAtTime(freq * 2, now + 0.045);
    overtone.connect(overtoneGain);

    shaper.connect(lp);
    lp.connect(masterOut);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + sDur + 0.02);
    overtone.stop(now + sDur + 0.02);
  },

  // 8. Surreal Harmonic Shimmer
  surrealShimmer({ ac, masterOut, pad, now, dur }) {
    const freq = getRootFreq(pad, 587.33);
    const mDur = Math.max(0.55, dur);

    [1, 1.5, 2].forEach((mult, idx) => {
      const g = makeEnvelope(ac, masterOut, now, mDur / (idx + 0.7), {
        peak: 0.22 / (idx + 1),
        attack: 0.04 + idx * 0.05
      });
      const osc = ac.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * mult, now);
      osc.connect(g);
      osc.start(now);
      osc.stop(now + mDur + 0.03);
    });
  },

// 9. Warm Harmonic Swell (musical lift without siren pitch sweep)
  riser({ ac, masterOut, whiteNoiseBuffer, pad, now, dur }) {
    const rDur = Math.max(0.45, dur);
    const root = getRootFreq(pad, 261.63);

    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(320, now);
    lp.frequency.exponentialRampToValueAtTime(2200, now + rDur * 0.9);

    const busGain = makeEnvelope(ac, masterOut, now, rDur, { peak: 0.28, attack: rDur * 0.65 });
    lp.connect(busGain);

    // Musical fifth & octave swell at steady pitch so notes stay clear
    const intervals = [1, 1.4983, 2];
    intervals.forEach((mult, idx) => {
      const osc = ac.createOscillator();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(root * mult, now);

      const voiceGain = makeEnvelope(ac, lp, now, rDur, {
        peak: idx === 0 ? 0.34 : 0.16,
        attack: rDur * (0.55 + idx * 0.08)
      });
      osc.connect(voiceGain);
      osc.start(now);
      osc.stop(now + rDur + 0.03);
    });

    // Soft air cushion (kept low so it never sounds like an alarm or harsh rush)
    if (whiteNoiseBuffer) {
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(450, now);
      bp.frequency.exponentialRampToValueAtTime(1600, now + rDur);
      bp.Q.setValueAtTime(0.8, now);

      const nGain = makeEnvelope(ac, masterOut, now, rDur, { peak: 0.08, attack: rDur * 0.7 });
      const src = ac.createBufferSource();
      src.buffer = whiteNoiseBuffer;
      src.connect(bp);
      bp.connect(nGain);
      src.start(now);
      src.stop(now + rDur + 0.03);
    }
  },
// 10. Pitched Concert Timpani / Kettle Drum (musical low-end impact)
  timpani({ ac, masterOut, whiteNoiseBuffer, pad, now, dur }) {
    const tDur = Math.max(0.55, dur);
    const root = getRootFreq(pad, 130.81);

    // 1. Resonant drumhead fundamental (brief mallet pitch dip, then holds true pitch)
    const bodyGain = makeEnvelope(ac, masterOut, now, tDur, { peak: 0.44, attack: 0.005 });
    const bodyOsc = ac.createOscillator();
    bodyOsc.type = 'sine';
    bodyOsc.frequency.setValueAtTime(root * 1.28, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(root, now + 0.045);
    bodyOsc.connect(bodyGain);
    bodyOsc.start(now);
    bodyOsc.stop(now + tDur + 0.03);

    // 2. Tuned drumhead overtones (fifth + octave so low notes cut through clearly)
    [
      { mult: 1.4983, peak: 0.16, decayScale: 0.65 },
      { mult: 2.0000, peak: 0.14, decayScale: 0.55 }
    ].forEach(({ mult, peak, decayScale }) => {
      const ovGain = makeEnvelope(ac, masterOut, now, tDur * decayScale, { peak, attack: 0.004 });
      const ovOsc = ac.createOscillator();
      ovOsc.type = 'triangle';
      ovOsc.frequency.setValueAtTime(root * mult * 1.15, now);
      ovOsc.frequency.exponentialRampToValueAtTime(root * mult, now + 0.04);
      ovOsc.connect(ovGain);
      ovOsc.start(now);
      ovOsc.stop(now + tDur * decayScale + 0.03);
    });

    // 3. Soft felt-mallet skin strike (short burst instead of explosion wash)
    if (whiteNoiseBuffer) {
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(650, now);
      lp.frequency.exponentialRampToValueAtTime(160, now + 0.06);

      const malletGain = makeEnvelope(ac, masterOut, now, 0.07, { peak: 0.18, attack: 0.002 });
      const src = ac.createBufferSource();
      src.buffer = whiteNoiseBuffer;
      src.connect(lp);
      lp.connect(malletGain);
      src.start(now);
      src.stop(now + 0.08);
    }
  },
};