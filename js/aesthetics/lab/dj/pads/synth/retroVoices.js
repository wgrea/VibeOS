// aesthetics/lab/dj/pads/synth/retroVoices.js
// Acoustic, Mallet, Orchestral & Motif Recipes (ordered by new key assignment 1..9, 0)

function makeGain(ac, dest, now, dur, peak = 0.28, attack = 0.008) {
  const safeDur = Math.max(0.04, dur);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0005, now);
  g.gain.linearRampToValueAtTime(peak, now + Math.min(attack, safeDur * 0.45));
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

export const RETRO_VOICES = {
  // Key 1: MARIMBA
  marimba({ ac, masterOut, pad, now, dur }) {
    const freq = getRootFreq(pad, 392.00);
    const hitDur = Math.max(0.35, dur);

    const fundGain = makeGain(ac, masterOut, now, hitDur, 0.38, 0.003);
    const fund = ac.createOscillator();
    fund.type = 'sine';
    fund.frequency.setValueAtTime(freq, now);
    fund.connect(fundGain);
    fund.start(now);
    fund.stop(now + hitDur + 0.02);

    const overDur = Math.min(0.14, hitDur * 0.35);
    const overGain = makeGain(ac, masterOut, now, overDur, 0.16, 0.002);
    const over = ac.createOscillator();
    over.type = 'sine';
    over.frequency.setValueAtTime(freq * 4, now);
    over.connect(overGain);
    over.start(now);
    over.stop(now + overDur + 0.02);

    const knockGain = makeGain(ac, masterOut, now, 0.035, 0.22, 0.001);
    const knock = ac.createOscillator();
    knock.type = 'triangle';
    knock.frequency.setValueAtTime(freq * 2.2, now);
    knock.frequency.exponentialRampToValueAtTime(freq * 0.6, now + 0.03);
    knock.connect(knockGain);
    knock.start(now);
    knock.stop(now + 0.04);
  },

  // Key 2 & Key 4: HOUSE PN / HOUSE HI
  housePiano({ ac, masterOut, whiteNoiseBuffer, pad, now, dur }) {
    const freqs = pad?.freqs?.length ? pad.freqs : [261.63, 311.13, 392.00];
    const pDur = Math.max(0.48, dur);

    if (whiteNoiseBuffer) {
      const hammer = ac.createBufferSource();
      hammer.buffer = whiteNoiseBuffer;
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(3400, now);
      const hGain = makeGain(ac, masterOut, now, 0.022, 0.16, 0.001);
      hammer.connect(bp);
      bp.connect(hGain);
      hammer.start(now);
      hammer.stop(now + 0.03);
    }

    freqs.forEach((f) => {
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(5200, now);
      lp.frequency.exponentialRampToValueAtTime(880, now + 0.16);
      lp.frequency.exponentialRampToValueAtTime(420, now + pDur);

      const gain = makeGain(ac, masterOut, now, pDur, 0.16, 0.002);
      lp.connect(gain);

      [
        { mult: 1, type: 'triangle', det: -4 },
        { mult: 1, type: 'sine', det: 5 },
        { mult: 2, type: 'sine', det: 0 }
      ].forEach(({ mult, type, det }) => {
        const osc = ac.createOscillator();
        osc.type = type;
        osc.frequency.setValueAtTime(f * mult, now);
        osc.detune.setValueAtTime(det, now);
        osc.connect(lp);
        osc.start(now);
        osc.stop(now + pDur + 0.02);
      });
    });
  },

// Key 3: DOOMER (overdriven / fuzzy guitar tone with cabinet roll-off)
doomerGuitar({ ac, masterOut, pad, now, dur }) {
  const freq = getRootFreq(pad, 110.00);
  const gDur = Math.max(0.65, dur);
  const boost = pad?.gainBoost ?? 1;

  const k = 65;
  const nSamples = 44100;
  const curve = new Float32Array(nSamples);
  const deg = Math.PI / 180;
  for (let i = 0; i < nSamples; ++i) {
    const x = (i * 2) / nSamples - 1;
    curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
  }

  const shaper = ac.createWaveShaper();
  shaper.curve = curve;
  shaper.oversample = '2x';

  const midBoost = ac.createBiquadFilter();
  midBoost.type = 'peaking';
  midBoost.frequency.setValueAtTime(680, now);
  midBoost.Q.setValueAtTime(1.4, now);
  midBoost.gain.setValueAtTime(5, now);

  const cabLp = ac.createBiquadFilter();
  cabLp.type = 'lowpass';
  cabLp.Q.setValueAtTime(1.1, now);
  cabLp.frequency.setValueAtTime(Math.min(3400, Math.max(1800, freq * 22)), now);
  cabLp.frequency.exponentialRampToValueAtTime(Math.max(650, freq * 7), now + gDur);

  const peakLevel = Math.min(0.55, 0.34 * boost);
  const gain = makeGain(ac, masterOut, now, gDur, peakLevel, 0.005);

  shaper.connect(midBoost);
  midBoost.connect(cabLp);
  cabLp.connect(gain);

  [-6, 6].forEach((det) => {
    const osc = ac.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now);
    osc.detune.setValueAtTime(det, now);
    osc.connect(shaper);
    osc.start(now);
    osc.stop(now + gDur + 0.03);
  });
},

  // Key 5: SNES ORC
  snesOrchestral({ ac, masterOut, pad, now, dur }) {
    const freqs = pad?.freqs?.length ? pad.freqs : [261.63];
    const sDur = Math.max(0.65, dur);

    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(520, now);
    lp.frequency.linearRampToValueAtTime(1850, now + Math.min(0.28, sDur * 0.45));
    lp.frequency.exponentialRampToValueAtTime(620, now + sDur);

    const gain = makeGain(ac, masterOut, now, sDur, 0.24, Math.min(0.16, sDur * 0.3));
    lp.connect(gain);

    freqs.forEach((f) => {
      [-10, 0, 10].forEach((det) => {
        const osc = ac.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now);
        osc.detune.setValueAtTime(det, now);
        osc.connect(lp);
        osc.start(now);
        osc.stop(now + sDur + 0.02);
      });
    });
  },

  // Key 6: MIDI PNO
  userKey1({ ac, masterOut, pad, now, dur }) {
    const freq = getRootFreq(pad, 261.63);
    const pDur = Math.max(0.55, dur);

    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(freq * 9, 4800), now);
    lp.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.4, 240), now + pDur);

    const gain = makeGain(ac, masterOut, now, pDur, 0.34, 0.004);
    lp.connect(gain);

    const body = ac.createOscillator();
    body.type = 'triangle';
    body.frequency.setValueAtTime(freq, now);
    body.connect(lp);
    body.start(now);
    body.stop(now + pDur + 0.02);

    const tine = ac.createOscillator();
    tine.type = 'sine';
    tine.frequency.setValueAtTime(freq * 3, now);
    const tineGain = makeGain(ac, lp, now, Math.min(0.16, pDur * 0.3), 0.14, 0.002);
    tine.connect(tineGain);
    tine.start(now);
    tine.stop(now + 0.18);
  },

  // Key 7: INDIE GT
  indieGuitar({ ac, masterOut, whiteNoiseBuffer, pad, now, dur }) {
    const freqs = pad?.freqs?.length ? pad.freqs : [261.63, 329.63, 392.00];
    const strumDur = Math.max(0.65, dur);

    const body = ac.createBiquadFilter();
    body.type = 'peaking';
    body.frequency.setValueAtTime(240, now);
    body.Q.setValueAtTime(1.8, now);
    body.gain.setValueAtTime(6, now);

    const sparkle = ac.createBiquadFilter();
    sparkle.type = 'highshelf';
    sparkle.frequency.setValueAtTime(2400, now);
    sparkle.gain.setValueAtTime(4, now);

    body.connect(sparkle);
    sparkle.connect(masterOut);

    freqs.forEach((f, idx) => {
      const strumOffset = idx * 0.022;
      const t0 = now + strumOffset;
      const noteDur = Math.max(0.08, strumDur - strumOffset);

      if (whiteNoiseBuffer) {
        const pick = ac.createBufferSource();
        pick.buffer = whiteNoiseBuffer;
        const bp = ac.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(2800, t0);
        const pGain = makeGain(ac, body, t0, 0.018, 0.09, 0.001);
        pick.connect(bp);
        bp.connect(pGain);
        pick.start(t0);
        pick.stop(t0 + 0.025);
      }

      [-6, 6].forEach((det) => {
        const lp = ac.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(Math.min(f * 9, 4600), t0);
        lp.frequency.exponentialRampToValueAtTime(Math.max(f * 2.0, 380), t0 + noteDur);

        const sGain = makeGain(ac, body, t0, noteDur, 0.14, 0.004);
        lp.connect(sGain);

        const osc = ac.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t0);
        osc.detune.setValueAtTime(det, t0);
        osc.connect(lp);
        osc.start(t0);
        osc.stop(t0 + noteDur + 0.02);
      });
    });
  },

  // Key 8: UPRIGHT
  uprightPluck({ ac, masterOut, pad, now, dur = 0.45 }) {
    const base = getRootFreq(pad, 392.00);
    const pDur = Math.max(0.26, dur);

    const bodyGain = makeGain(ac, masterOut, now, pDur, 0.34, 0.004);
    const bodyOsc = ac.createOscillator();
    bodyOsc.type = 'sine';
    bodyOsc.frequency.setValueAtTime(base, now);
    bodyOsc.connect(bodyGain);
    bodyOsc.start(now);
    bodyOsc.stop(now + pDur + 0.02);

    const octGain = makeGain(ac, masterOut, now, pDur * 0.55, 0.12, 0.003);
    const octOsc = ac.createOscillator();
    octOsc.type = 'triangle';
    octOsc.frequency.setValueAtTime(base * 2, now);
    octOsc.connect(octGain);
    octOsc.start(now);
    octOsc.stop(now + pDur * 0.55 + 0.02);

    const clickGain = makeGain(ac, masterOut, now, 0.025, 0.16, 0.001);
    const clickOsc = ac.createOscillator();
    clickOsc.type = 'triangle';
    clickOsc.frequency.setValueAtTime(base * 3.5, now);
    clickOsc.frequency.exponentialRampToValueAtTime(base * 1.2, now + 0.022);
    clickOsc.connect(clickGain);
    clickOsc.start(now);
    clickOsc.stop(now + 0.03);
  },

  // Key 9: REED HI
  thomasSynth({ ac, masterOut, pad, now, dur }) {
    const freq = getRootFreq(pad, 392.00);
    const tDur = Math.max(0.35, dur);

    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(freq * 3.8, now);
    lp.frequency.exponentialRampToValueAtTime(freq * 1.8, now + tDur);

    const gain = makeGain(ac, masterOut, now, tDur, 0.28, 0.018);
    lp.connect(gain);

    [-6, 6].forEach((det) => {
      const osc = ac.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(det, now);
      osc.connect(lp);
      osc.start(now);
      osc.stop(now + tDur + 0.02);
    });
  },

  // Key 0: CELESTA
  glassCelestaNote({ ac, masterOut, pad, now, dur = 0.45 }) {
    const base = getRootFreq(pad, 523.25);
    const fDur = Math.max(0.25, dur);

    const gain = makeGain(ac, masterOut, now, fDur, 0.28, 0.004);
    const osc = ac.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(base, now);
    osc.connect(gain);
    osc.start(now);
    osc.stop(now + fDur + 0.02);

    const octaveGain = makeGain(ac, masterOut, now, fDur * 0.65, 0.11, 0.003);
    const octaveOsc = ac.createOscillator();
    octaveOsc.type = 'sine';
    octaveOsc.frequency.setValueAtTime(base * 2, now);
    octaveOsc.connect(octaveGain);
    octaveOsc.start(now);
    octaveOsc.stop(now + fDur * 0.65 + 0.02);
  },

  // Center / Motif voices
  gbBomb({ ac, masterOut, gbNoiseBuffer, pad, now, dur }) {
    const bDur = Math.max(0.4, dur);
    const ratio = getPitchRatio(pad, 261.63);

    if (gbNoiseBuffer) {
      const noise = ac.createBufferSource();
      noise.buffer = gbNoiseBuffer;
      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(95, now + bDur);

      const nGain = makeGain(ac, masterOut, now, bDur, 0.52, 0.005);
      noise.connect(filter);
      filter.connect(nGain);
      noise.start(now);
      noise.stop(now + bDur + 0.02);
    }

    const sub = ac.createOscillator();
    const sGain = makeGain(ac, masterOut, now, bDur * 0.65, 0.32, 0.005);
    sub.type = 'sine';
    sub.frequency.setValueAtTime(110 * ratio, now);
    sub.frequency.exponentialRampToValueAtTime(Math.max(26, 32 * ratio), now + bDur * 0.65);
    sub.connect(sGain);
    sub.start(now);
    sub.stop(now + bDur * 0.65 + 0.02);
  },

  tophamTheme({ ac, masterOut, pad, now }) {
    const ratio = getPitchRatio(pad, 392.00);
    const notes = [
      { f: 392.00 * ratio, t: 0.00, d: 0.14 },
      { f: 523.25 * ratio, t: 0.15, d: 0.14 },
      { f: 659.25 * ratio, t: 0.30, d: 0.14 },
      { f: 587.33 * ratio, t: 0.45, d: 0.24 }
    ];
    notes.forEach(({ f, t, d }) => {
      const start = now + t;
      const gain = makeGain(ac, masterOut, start, d, 0.28, 0.006);
      const osc = ac.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, start);
      osc.connect(gain);
      osc.start(start);
      osc.stop(start + d + 0.02);
    });
  },

  lydianFifthArp({ ac, masterOut, pad, now }) {
    const ratio = getPitchRatio(pad, 392.00);
    const base = 392.00 * ratio;
    const notes = [
      { f: base, t: 0.00, d: 0.14 },
      { f: base * 1.4983, t: 0.15, d: 0.14 },
      { f: base * 2.2449, t: 0.30, d: 0.14 },
      { f: base * 2.0000, t: 0.45, d: 0.24 }
    ];
    notes.forEach(({ f, t, d }) => {
      const start = now + t;
      const gain = makeGain(ac, masterOut, start, d, 0.28, 0.006);
      const osc = ac.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, start);
      osc.connect(gain);
      osc.start(start);
      osc.stop(start + d + 0.02);
    });
  }
};