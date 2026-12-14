// aesthetics/lab/dj/pads/synth/sharedVoices.js
// Shared Club, Drum & FX Recipes

function getRootFreq(pad, fallback = 261.63) {
  const f = pad?.freqs?.[0];
  return typeof f === 'number' && Number.isFinite(f) && f > 0 ? f : fallback;
}

function getPitchRatio(pad, refFreq = 261.63) {
  return getRootFreq(pad, refFreq) / refFreq;
}

export const SHARED_VOICES = {
  raveStab({ ac, masterOut, pad, now, dur }) {
    const freqs = pad?.freqs?.length ? pad.freqs : [261.63, 311.13, 392.00];
    const safeDur = Math.max(0.05, dur);

    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2800, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + safeDur);

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + Math.min(0.01, safeDur * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.001, now + safeDur);

    filter.connect(gain);
    gain.connect(masterOut);

    freqs.forEach((f) => {
      [-7, 7].forEach((detune) => {
        const osc = ac.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, now);
        osc.detune.setValueAtTime(detune, now);
        osc.connect(filter);
        osc.start(now);
        osc.stop(now + safeDur + 0.02);
      });
    });
  },

  hoover({ ac, masterOut, pad, now, dur }) {
    const freqs = pad?.freqs?.length ? pad.freqs : [220.00, 220.00];
    const safeDur = Math.max(0.08, dur);

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.32, now + Math.min(0.015, safeDur * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.001, now + safeDur);
    gain.connect(masterOut);

    freqs.forEach((f, idx) => {
      const osc = ac.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f * 1.35, now);
      osc.frequency.exponentialRampToValueAtTime(f, now + Math.min(0.14, safeDur * 0.6));
      osc.detune.setValueAtTime(idx === 0 ? -12 : 12, now);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + safeDur + 0.02);
    });
  },

  concertBrass({ ac, masterOut, pad, now, dur }) {
    const freqs = pad?.freqs?.length ? pad.freqs : [261.63, 392.00];
    const safeDur = Math.max(0.08, dur);

    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, now);
    filter.frequency.exponentialRampToValueAtTime(3400, now + Math.min(0.07, safeDur * 0.35));
    filter.frequency.exponentialRampToValueAtTime(1400, now + safeDur);

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.34, now + Math.min(0.03, safeDur * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.001, now + safeDur);

    filter.connect(gain);
    gain.connect(masterOut);

    freqs.forEach((f, idx) => {
      const osc = ac.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      osc.detune.setValueAtTime(idx === 0 ? -5 : 6, now);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + safeDur + 0.02);
    });
  },

  trancePluck({ ac, masterOut, pad, now, dur }) {
    const freq = getRootFreq(pad, 523.25);
    const safeDur = Math.max(0.05, dur);

    const osc = ac.createOscillator();
    const filter = ac.createBiquadFilter();
    const gain = ac.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(7200, Math.max(1400, freq * 8)), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(180, freq * 0.65), now + safeDur);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.28, now + Math.min(0.006, safeDur * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.001, now + safeDur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(masterOut);
    osc.start(now);
    osc.stop(now + safeDur + 0.02);
  },

  bomb8({ ac, masterOut, whiteNoiseBuffer, pad, now, dur }) {
    const safeDur = Math.max(0.08, dur);
    const ratio = getPitchRatio(pad, 65.41);

    if (whiteNoiseBuffer) {
      const noise = ac.createBufferSource();
      noise.buffer = whiteNoiseBuffer;

      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(2400, 950 * Math.sqrt(ratio)), now);
      filter.frequency.exponentialRampToValueAtTime(75, now + safeDur);

      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.55, now + Math.min(0.005, safeDur * 0.2));
      gain.gain.exponentialRampToValueAtTime(0.001, now + safeDur);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(masterOut);
      noise.start(now);
      noise.stop(now + safeDur + 0.02);
    }

    const sub = ac.createOscillator();
    const subGain = ac.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(110 * ratio, now);
    sub.frequency.exponentialRampToValueAtTime(Math.max(24, 34 * ratio), now + safeDur * 0.85);
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.45, now + Math.min(0.005, safeDur * 0.2));
    subGain.gain.exponentialRampToValueAtTime(0.001, now + safeDur);

    sub.connect(subGain);
    subGain.connect(masterOut);
    sub.start(now);
    sub.stop(now + safeDur + 0.02);
  },

  kick({ ac, masterOut, pad, now, dur }) {
    const safeDur = Math.max(0.05, dur);
    const ratio = getPitchRatio(pad, 65.41);

    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(165 * Math.sqrt(ratio), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(26, 34 * Math.sqrt(ratio)), now + safeDur);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.65, now + Math.min(0.004, safeDur * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.001, now + safeDur);

    osc.connect(gain);
    gain.connect(masterOut);
    osc.start(now);
    osc.stop(now + safeDur + 0.02);
  },

  snare({ ac, masterOut, whiteNoiseBuffer, now, dur }) {
    if (!whiteNoiseBuffer) return;
    const safeDur = Math.max(0.04, dur);

    const noise = ac.createBufferSource();
    noise.buffer = whiteNoiseBuffer;

    const filter = ac.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(700, now);

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.42, now + Math.min(0.003, safeDur * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.001, now + safeDur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(masterOut);
    noise.start(now);
    noise.stop(now + safeDur + 0.02);
  },

  hihat({ ac, masterOut, whiteNoiseBuffer, now, dur }) {
    if (!whiteNoiseBuffer) return;
    const safeDur = Math.max(0.02, dur);

    const noise = ac.createBufferSource();
    noise.buffer = whiteNoiseBuffer;

    const filter = ac.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(5500, now);

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.28, now + Math.min(0.002, safeDur * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.001, now + safeDur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(masterOut);
    noise.start(now);
    noise.stop(now + safeDur + 0.02);
  },

  tom({ ac, masterOut, pad, now, dur }) {
    const startFreq = getRootFreq(pad, 220);
    const safeDur = Math.max(0.05, dur);

    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(28, startFreq * 0.45), now + safeDur);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.45, now + Math.min(0.005, safeDur * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.001, now + safeDur);

    osc.connect(gain);
    gain.connect(masterOut);
    osc.start(now);
    osc.stop(now + safeDur + 0.02);
  },

  laser({ ac, masterOut, pad, now, dur }) {
    const safeDur = Math.max(0.05, dur);
    const ratio = getPitchRatio(pad, 523.25);

    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1250 * ratio, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(45, 120 * ratio), now + safeDur);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.32, now + Math.min(0.005, safeDur * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.001, now + safeDur);

    osc.connect(gain);
    gain.connect(masterOut);
    osc.start(now);
    osc.stop(now + safeDur + 0.02);
  },

  airhorn({ ac, masterOut, pad, now, dur }) {
    const safeDur = Math.max(0.08, dur);
    const base = getRootFreq(pad, 440);
    const chord = [base, base * (554.37 / 440), base * (659.25 / 440)];

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.3, now + Math.min(0.02, safeDur * 0.2));
    gain.gain.setValueAtTime(0.3, now + safeDur * 0.75);
    gain.gain.exponentialRampToValueAtTime(0.001, now + safeDur);
    gain.connect(masterOut);

    chord.forEach((f) => {
      const osc = ac.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f * 0.92, now);
      osc.frequency.linearRampToValueAtTime(f, now + Math.min(0.05, safeDur * 0.4));
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + safeDur + 0.02);
    });
  },

  riser({ ac, masterOut, pad, now, dur }) {
    const safeDur = Math.max(0.08, dur);
    const ratio = getPitchRatio(pad, 261.63);

    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140 * ratio, now);
    osc.frequency.exponentialRampToValueAtTime(1450 * ratio, now + safeDur);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.linearRampToValueAtTime(0.36, now + safeDur * 0.85);
    gain.gain.exponentialRampToValueAtTime(0.001, now + safeDur);

    osc.connect(gain);
    gain.connect(masterOut);
    osc.start(now);
    osc.stop(now + safeDur + 0.02);
  },

  drop({ ac, masterOut, pad, now, dur }) {
    const safeDur = Math.max(0.08, dur);
    const ratio = getPitchRatio(pad, 261.63);

    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(520 * ratio, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(24, 42 * ratio), now + safeDur);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.45, now + Math.min(0.006, safeDur * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.001, now + safeDur);

    osc.connect(gain);
    gain.connect(masterOut);
    osc.start(now);
    osc.stop(now + safeDur + 0.02);
  },

  siren({ ac, masterOut, pad, now, dur }) {
    const safeDur = Math.max(0.08, dur);
    const ratio = getPitchRatio(pad, 261.63);

    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620 * ratio, now);
    osc.frequency.linearRampToValueAtTime(980 * ratio, now + safeDur * 0.5);
    osc.frequency.linearRampToValueAtTime(620 * ratio, now + safeDur);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.32, now + Math.min(0.015, safeDur * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.001, now + safeDur);

    osc.connect(gain);
    gain.connect(masterOut);
    osc.start(now);
    osc.stop(now + safeDur + 0.02);
  }
};