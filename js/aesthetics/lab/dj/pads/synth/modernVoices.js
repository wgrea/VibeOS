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

    const thumpGain = makeEnvelope(ac, masterOut, now, 0.38, { peak: 0.42, attack: 0.008 });
    const thump = ac.createOscillator();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(125 * ratio, now);
    thump.frequency.exponentialRampToValueAtTime(Math.max(28, 38 * ratio), now + 0.34);
    thump.connect(thumpGain);
    thump.start(now);
    thump.stop(now + 0.42);

    if (whiteNoiseBuffer) {
      const rush = ac.createBufferSource();
      rush.buffer = whiteNoiseBuffer;
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1100, now);
      lp.frequency.exponentialRampToValueAtTime(140, now + lDur);
      const rGain = makeEnvelope(ac, masterOut, now, lDur, { peak: 0.24, attack: 0.025 });
      rush.connect(lp);
      lp.connect(rGain);
      rush.start(now);
      rush.stop(now + lDur + 0.03);
    }

    const chord = pad?.freqs?.length ? pad.freqs : [root, root * 1.498, root * 2.245];
    chord.forEach((f) => {
      const padGain = makeEnvelope(ac, masterOut, now + 0.1, lDur - 0.1, { peak: 0.12, attack: 0.16 });
      const osc = ac.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + 0.1);
      osc.connect(padGain);
      osc.start(now + 0.1);
      osc.stop(now + lDur + 0.03);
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
    const sDur = Math.max(0.35, dur);

    const gain = makeEnvelope(ac, masterOut, now, sDur, { peak: 0.62, attack: 0.005 });
    const osc = ac.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 1.9, now);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.06);
    osc.connect(gain);
    osc.start(now);
    osc.stop(now + sDur + 0.02);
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

  // 9. Pitched Riser Swell
  riser({ ac, masterOut, whiteNoiseBuffer, pad, now, dur }) {
    const rDur = Math.max(0.4, dur);
    const ratio = getPitchRatio(pad, 523.25);

    const oscGain = makeEnvelope(ac, masterOut, now, rDur, { peak: 0.24, attack: rDur * 0.72 });
    const osc = ac.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(180 * ratio, now);
    osc.frequency.exponentialRampToValueAtTime(960 * ratio, now + rDur);
    osc.connect(oscGain);
    osc.start(now);
    osc.stop(now + rDur + 0.02);

    if (whiteNoiseBuffer) {
      const nGain = makeEnvelope(ac, masterOut, now, rDur, { peak: 0.2, attack: rDur * 0.68 });
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(300, now);
      bp.frequency.exponentialRampToValueAtTime(2800, now + rDur);
      const src = ac.createBufferSource();
      src.buffer = whiteNoiseBuffer;
      src.connect(bp);
      bp.connect(nGain);
      src.start(now);
      src.stop(now + rDur + 0.02);
    }
  },

  // 10. Pitched Impact Boom
  bomb8({ ac, masterOut, whiteNoiseBuffer, pad, now, dur }) {
    const bDur = Math.max(0.45, dur);
    const ratio = getPitchRatio(pad, 261.63);

    const subGain = makeEnvelope(ac, masterOut, now, bDur, { peak: 0.52, attack: 0.004 });
    const sub = ac.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(110 * ratio, now);
    sub.frequency.exponentialRampToValueAtTime(Math.max(26, 34 * ratio), now + bDur * 0.85);
    sub.connect(subGain);
    sub.start(now);
    sub.stop(now + bDur + 0.02);

    if (whiteNoiseBuffer) {
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(750, now);
      lp.frequency.exponentialRampToValueAtTime(110, now + bDur);
      const nGain = makeEnvelope(ac, masterOut, now, bDur, { peak: 0.24, attack: 0.004 });
      const src = ac.createBufferSource();
      src.buffer = whiteNoiseBuffer;
      src.connect(lp);
      lp.connect(nGain);
      src.start(now);
      src.stop(now + bDur + 0.02);
    }
  }
};