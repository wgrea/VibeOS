// aesthetics/lab/dj/pads/synth/modernVoices.js
// Atmospheric, Surreal Choir, Nostalgia, House & Indie Recipes (ordered by new key assignment 1..9, 0)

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

export const MODERN_VOICES = {
  // Key 1: DAYDREAM
  daydreamBloom({ ac, masterOut, pad, now, dur }) {
    const freqs = pad?.freqs?.length ? pad.freqs : [261.63, 329.63, 392.00, 493.88];
    const dDur = Math.max(1.0, dur);

    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(480, now);
    lp.frequency.linearRampToValueAtTime(1550, now + dDur * 0.42);
    lp.frequency.exponentialRampToValueAtTime(440, now + dDur);

    const outGain = makeEnvelope(ac, masterOut, now, dDur, { peak: 0.28, attack: 0.24 });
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

  // Key 2: CHOIR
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

  // Key 3: REESE BS (louder single-note low bass)
  reeseBass({ ac, masterOut, pad, now, dur }) {
    const freq = getRootFreq(pad, 65.41);
    const bDur = Math.max(0.38, dur);

    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.max(460, freq * 8.5), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(160, freq * 2.8), now + bDur);

    const gain = makeEnvelope(ac, masterOut, now, bDur, { peak: 0.52, attack: 0.008 });
    filter.connect(gain);

    [-11, 11].forEach((detune) => {
      const osc = ac.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(detune, now);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + bDur + 0.02);
    });
  },

  // Key 4: SHIMMER
  surrealShimmer({ ac, masterOut, pad, now, dur }) {
    const freq = getRootFreq(pad, 587.33);
    const mDur = Math.max(0.55, dur);

    [1, 1.5, 2].forEach((mult, idx) => {
      const g = makeEnvelope(ac, masterOut, now, mDur / (idx + 0.7), {
        peak: 0.24 / (idx + 1),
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

  // Key 5: DUB CHORD (warm house/nostalgic chord bloom without retro console tone)
  dubChordNote({ ac, masterOut, pad, now, dur }) {
    const freqs = pad?.freqs?.length ? pad.freqs : [261.63, 311.13, 392.00];
    const cDur = Math.max(0.65, dur);

    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1900, now);
    lp.frequency.exponentialRampToValueAtTime(520, now + cDur);

    const outGain = makeEnvelope(ac, masterOut, now, cDur, { peak: 0.34, attack: 0.025 });
    lp.connect(outGain);

    freqs.forEach((f, idx) => {
      [-6, 6].forEach((det) => {
        const osc = ac.createOscillator();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(f, now);
        osc.detune.setValueAtTime(det, now);
        osc.connect(lp);
        osc.start(now);
        osc.stop(now + cDur + 0.03);
      });
    });
  },

  // Key 6: VELVET PAD (soft surreal pad replacing retro console/timpani)
  velvetPad({ ac, masterOut, pad, now, dur }) {
    const root = getRootFreq(pad, 261.63);
    const pDur = Math.max(0.75, dur);

    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1150, now);
    lp.frequency.exponentialRampToValueAtTime(420, now + pDur);

    const outGain = makeEnvelope(ac, masterOut, now, pDur, { peak: 0.32, attack: 0.14 });
    lp.connect(outGain);

    [1, 1.4983, 2].forEach((mult, idx) => {
      const osc = ac.createOscillator();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(root * mult, now);
      osc.connect(lp);
      osc.start(now);
      osc.stop(now + pDur + 0.03);
    });
  },

  // Key 7: GLIDE PLUCK (soft indie/house note with gentle pitch lift, no alert sweep)
  glidePluck({ ac, masterOut, pad, now, dur }) {
    const root = getRootFreq(pad, 523.25);
    const pDur = Math.max(0.4, dur);

    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2400, now);
    lp.frequency.exponentialRampToValueAtTime(550, now + pDur);

    const outGain = makeEnvelope(ac, masterOut, now, pDur, { peak: 0.34, attack: 0.008 });
    lp.connect(outGain);

    const osc = ac.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(root * 0.96, now);
    osc.frequency.exponentialRampToValueAtTime(root, now + 0.09);
    osc.connect(lp);
    osc.start(now);
    osc.stop(now + pDur + 0.02);

    const oct = ac.createOscillator();
    oct.type = 'sine';
    oct.frequency.setValueAtTime(root * 2, now);
    const octGain = makeEnvelope(ac, lp, now, pDur * 0.7, { peak: 0.14, attack: 0.006 });
    oct.connect(octGain);
    oct.start(now);
    oct.stop(now + pDur * 0.7 + 0.02);
  },

  // Key 8: TOUCHDWN
  airportTouchdown({ ac, masterOut, whiteNoiseBuffer, pad, now, dur }) {
    const lDur = Math.max(0.85, dur);
    const root = getRootFreq(pad, 261.63);
    const ratio = root / 261.63;

    const thumpGain = makeEnvelope(ac, masterOut, now, 0.34, { peak: 0.28, attack: 0.008 });
    const thump = ac.createOscillator();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(125 * ratio, now);
    thump.frequency.exponentialRampToValueAtTime(Math.max(28, 38 * ratio), now + 0.30);
    thump.connect(thumpGain);
    thump.start(now);
    thump.stop(now + 0.38);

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

    const chord = pad?.freqs?.length ? pad.freqs : [root, root * 1.498, root * 2.245];
    chord.forEach((f) => {
      const padGain = makeEnvelope(ac, masterOut, now, lDur, { peak: 0.28, attack: 0.02 });
      const osc = ac.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now);
      osc.connect(padGain);
      osc.start(now);
      osc.stop(now + lDur + 0.03);

      const highGain = makeEnvelope(ac, masterOut, now, lDur * 0.85, { peak: 0.11, attack: 0.015 });
      const highOsc = ac.createOscillator();
      highOsc.type = 'sine';
      highOsc.frequency.setValueAtTime(f * 2, now);
      highOsc.connect(highGain);
      highOsc.start(now);
      highOsc.stop(now + lDur + 0.03);
    });
  },

  // Key 9: SUB 808 (boosted for clear presence on standard speakers)
  sub808({ ac, masterOut, pad, now, dur }) {
    const freq = getRootFreq(pad, 65.41);
    const sDur = Math.max(0.5, dur);

    const shaper = ac.createWaveShaper();
    const curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const x = (i * 2) / 256 - 1;
      curve[i] = Math.tanh(x * 2.6);
    }
    shaper.curve = curve;

    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.max(380, freq * 6.5), now);

    const gain = makeEnvelope(ac, shaper, now, sDur, { peak: 0.75, attack: 0.005 });
    const osc = ac.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 1.5, now);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.045);
    osc.connect(gain);

    const overtoneGain = makeEnvelope(ac, shaper, now, sDur * 0.9, { peak: 0.28, attack: 0.008 });
    const overtone = ac.createOscillator();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 3, now);
    overtone.frequency.exponentialRampToValueAtTime(freq * 2, now + 0.045);
    overtone.connect(overtoneGain);

    shaper.connect(lp);
    lp.connect(masterOut);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + sDur + 0.02);
    overtone.stop(now + sDur + 0.02);
  },

// Key 0: HAZE SWELL (warm nostalgic chord swell with clear initial presence)
  hazeSwell({ ac, masterOut, whiteNoiseBuffer, pad, now, dur }) {
    const hDur = Math.max(0.7, dur);
    const root = getRootFreq(pad, 261.63);

    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(520, now);
    lp.frequency.exponentialRampToValueAtTime(2100, now + hDur * 0.75);
    lp.frequency.exponentialRampToValueAtTime(680, now + hDur);

    const busGain = makeEnvelope(ac, masterOut, now, hDur, { peak: 0.42, attack: 0.025 });
    lp.connect(busGain);

    // Root, fifth, and octave so pitch is unmistakable on any speaker
    const voices = [
      { mult: 1.0, type: 'triangle', peak: 0.42, attack: 0.02 },
      { mult: 1.4983, type: 'sine', peak: 0.24, attack: 0.06 },
      { mult: 2.0, type: 'triangle', peak: 0.2, attack: 0.09 }
    ];

    voices.forEach(({ mult, type, peak, attack }) => {
      [-5, 5].forEach((det) => {
        const osc = ac.createOscillator();
        osc.type = type;
        osc.frequency.setValueAtTime(root * mult, now);
        osc.detune.setValueAtTime(det, now);

        const vGain = makeEnvelope(ac, lp, now, hDur, { peak, attack });
        osc.connect(vGain);
        osc.start(now);
        osc.stop(now + hDur + 0.03);
      });
    });

    if (whiteNoiseBuffer) {
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(600, now);
      bp.frequency.exponentialRampToValueAtTime(1800, now + hDur * 0.8);
      bp.Q.setValueAtTime(0.7, now);

      const nGain = makeEnvelope(ac, masterOut, now, hDur, { peak: 0.09, attack: 0.08 });
      const src = ac.createBufferSource();
      src.buffer = whiteNoiseBuffer;
      src.connect(bp);
      bp.connect(nGain);
      src.start(now);
      src.stop(now + hDur + 0.03);
    }
  }
};